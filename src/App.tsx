import { useCallback, useEffect, useRef, useState } from 'react';
import { ExpressionGenerator } from './generation/generator';
import { LEVELS, type Level } from './generation/types';
import { TypingSession } from './typing/session';
import { loadSettings, saveSettings, type Settings } from './stats/settings';
import { loadStats, saveStats, recordCompletion, recordSkip, resetStats, withSeen, type StatsData } from './stats/stats';
import { applyTheme } from './theme/themes';
import { applyMathFont } from './theme/mathfonts';
import { TypingArea, type LastResult } from './components/TypingArea';
import { DifficultyBar, Footer, Header } from './components/Chrome';
import { StatsView } from './components/StatsView';
import { HelpModal } from './components/HelpModal';

const ADVANCE_DELAY = 420;

export default function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [stats, setStats] = useState<StatsData>(loadStats);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const genRef = useRef<ExpressionGenerator | null>(null);
  if (!genRef.current) {
    const params = new URLSearchParams(location.search);
    genRef.current = new ExpressionGenerator({
      seed: params.get('seed') ?? Date.now(),
      mistakes: () => statsRef.current.mistakes,
      seen: stats.seen,
    });
  }
  const sessionRef = useRef<TypingSession | null>(null);
  if (!sessionRef.current) sessionRef.current = new TypingSession(genRef.current.next(settings.level));
  const session = sessionRef.current;

  const [version, setVersion] = useState(0);
  const bump = () => setVersion((v) => v + 1);
  const [hint, setHint] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [last, setLast] = useState<LastResult | null>(null);
  const [view, setView] = useState<'type' | 'stats'>('type');
  const [zen, setZen] = useState(false);
  const [help, setHelp] = useState(false);
  const [notice, setNotice] = useState<{ id: number; text: string; tone: 'best' | 'info' } | null>(null);
  const noticeTimer = useRef<number | null>(null);
  const [count, setCount] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const advanceTimer = useRef<number | null>(null);

  /** A brief message above the difficulty selector. */
  const announce = useCallback((text: string, tone: 'best' | 'info', ms: number) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice({ id: Date.now(), text, tone });
    noticeTimer.current = window.setTimeout(() => setNotice(null), ms);
  }, []);

  const focusInput = useCallback(() => {
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    applyTheme(settings.theme);
    applyMathFont(settings.mathFont);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  const updateSettings = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);

  /** Replace the current expression. Unfinished work counts as a skip. */
  const nextExpression = useCallback(
    (level: Level) => {
      if (advanceTimer.current) {
        clearTimeout(advanceTimer.current);
        advanceTimer.current = null;
      }
      const cur = sessionRef.current;
      if (cur && cur.started && !cur.completed) {
        setStats((s) => recordSkip(s, cur.activeMs, cur.mistakes));
      }
      const gen = genRef.current!;
      sessionRef.current = new TypingSession(gen.next(level));
      setStats((s) => withSeen(s, gen.seen));
      setHint(false);
      setCompleting(false);
      bump();
      focusInput();
    },
    [focusInput],
  );

  const changeLevel = useCallback(
    (level: Level) => {
      updateSettings({ level });
      setLast(null);
      nextExpression(level);
    },
    [nextExpression, updateSettings],
  );

  const onInput = useCallback(
    (value: string) => {
      const s = sessionRef.current!;
      if (completing) return;
      const done = s.update(value, performance.now());
      bump();
      if (!done) return;
      const cpm = s.cpm();
      const { stats: next, best } = recordCompletion(statsRef.current, {
        level: s.expression.level,
        latex: s.expression.latex,
        cpm,
        accuracy: s.accuracy,
        ms: s.activeMs,
        keystrokes: s.keystrokes,
        correctKeystrokes: s.correctKeystrokes,
        assisted: s.assisted,
        mistakes: s.mistakes,
      });
      setStats(next);
      setLast({ cpm, accuracy: s.accuracy, assisted: s.assisted, best, latex: s.expression.latex });
      if (best) announce(`new best on ${LEVELS[s.expression.level]}: ${Math.round(cpm)} cpm`, 'best', 3600);
      setCount((c) => c + 1);
      setCompleting(true);
      advanceTimer.current = window.setTimeout(() => {
        advanceTimer.current = null;
        nextExpression(settings.level);
      }, ADVANCE_DELAY);
    },
    [completing, nextExpression, settings.level, announce],
  );

  const restart = useCallback(() => {
    if (completing) return;
    sessionRef.current!.reset();
    bump();
    focusInput();
  }, [completing, focusInput]);

  const reveal = useCallback(() => {
    const s = sessionRef.current!;
    if (s.completed) return;
    s.assisted = true;
    setHint(true);
    focusInput();
  }, [focusInput]);

  const copyLast = useCallback(() => {
    if (!last) return;
    navigator.clipboard?.writeText(last.latex).then(
      () => announce('latex copied', 'info', 1400),
      () => {},
    );
    focusInput();
  }, [last, focusInput, announce]);

  const toggleZen = useCallback(() => {
    setZen((z) => {
      const next = !z;
      try {
        if (next && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
        if (!next && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      } catch {
        /* fullscreen unsupported */
      }
      return next;
    });
    setView('type');
    focusInput();
  }, [focusInput]);

  // Leaving browser fullscreen (Esc) leaves zen mode too.
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setZen(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Pause timing when the page loses focus.
  useEffect(() => {
    const pause = () => sessionRef.current?.pause();
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', pause);
    return () => {
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
    };
  }, []);

  const toggleStats = useCallback(() => {
    setView((v) => {
      const next = v === 'stats' ? 'type' : 'stats';
      if (next === 'type') focusInput();
      return next;
    });
  }, [focusInput]);

  // Shortcuts handled inside the typing field.
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        nextExpression(settings.level);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        restart();
      } else if (e.key === 'Enter') {
        e.preventDefault();
      }
    },
    [nextExpression, restart, settings.level],
  );

  // Global shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (help) return; // the dialog handles its own keys
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (mod && e.shiftKey && k === 'f') {
        e.preventDefault();
        toggleZen();
        return;
      }
      if (mod && !e.shiftKey && k === 'i') {
        e.preventDefault();
        toggleStats();
        return;
      }
      if (view === 'stats') {
        if (e.key === 'Escape') {
          e.preventDefault();
          setView('type');
          focusInput();
        }
        return;
      }
      if (mod && !e.shiftKey && k === 'h') {
        e.preventDefault();
        reveal();
        return;
      }
      if (mod && !e.shiftKey && k === 'y') {
        e.preventDefault();
        copyLast();
        return;
      }
      if (mod && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        const l = Math.max(0, Math.min(4, settings.level + (e.key === 'ArrowUp' ? 1 : -1))) as Level;
        if (l !== settings.level) changeLevel(l);
        return;
      }
      // Typing anywhere refocuses the input.
      const target = e.target as HTMLElement;
      const inField = target === inputRef.current;
      const interactive = target.closest('button, input, select, [role="listbox"], [role="dialog"], a');
      if (!inField && !interactive && !mod && !e.altKey && (e.key.length === 1 || e.key === 'Backspace')) {
        inputRef.current?.focus({ preventScroll: true });
      } else if (!inField && !interactive && e.key === 'Escape') {
        focusInput();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [help, view, toggleZen, toggleStats, reveal, copyLast, changeLevel, settings.level, focusInput]);

  return (
    <div className={`app ${zen ? 'zen' : ''}`}>
      {!zen && (
        <Header
          onStats={toggleStats}
          onZen={toggleZen}
          onHelp={() => setHelp(true)}
          statsOpen={view === 'stats'}
          onHome={() => (setView('type'), focusInput())}
        />
      )}
      <main className="main">
        {view === 'stats' ? (
          <StatsView
            stats={stats}
            onClose={() => (setView('type'), focusInput())}
            onReset={() => {
              setStats(resetStats());
              setLast(null);
            }}
          />
        ) : (
          <>
            {!zen && (
              <div className="difficulty-wrap">
                <div className="notice-slot" aria-live="polite">
                  {notice && (
                    <span key={notice.id} className={`notice ${notice.tone}`}>
                      {notice.text}
                    </span>
                  )}
                </div>
                <DifficultyBar level={settings.level} onChange={changeLevel} />
              </div>
            )}
            <TypingArea
              key={session.expression.latex}
              session={session}
              version={version}
              settings={settings}
              hint={hint}
              completing={completing}
              zen={zen}
              last={last}
              inputRef={inputRef}
              onInput={onInput}
              onKeyDown={onKeyDown}
              sessionCount={count}
            />
          </>
        )}
      </main>
      {!zen && view === 'type' && <Footer settings={settings} onSettings={updateSettings} onRefocus={focusInput} />}
      {help && (
        <HelpModal
          onClose={() => {
            setHelp(false);
            focusInput();
          }}
        />
      )}
      {zen && (
        <button className="zen-exit" onClick={toggleZen} aria-label="Exit zen mode">
          exit zen
        </button>
      )}
    </div>
  );
}
