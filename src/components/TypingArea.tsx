import { memo, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MathView } from './MathView';
import { renderMath, renderPreview } from '../latex/render';
import type { TypingSession } from '../typing/session';
import type { Settings } from '../stats/settings';
import { CheckIcon, CopyIcon, EyeIcon } from './icons';

export interface LastResult {
  cpm: number;
  accuracy: number;
  assisted: boolean;
  best: boolean;
  latex: string;
}

interface Props {
  session: TypingSession;
  version: number;
  settings: Settings;
  hint: boolean;
  completing: boolean;
  zen: boolean;
  last: LastResult | null;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  onInput: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onReveal: () => void;
  onCopyLast: () => void;
  copied: boolean;
  sessionCount: number;
}

export function TypingArea(props: Props) {
  const { session, settings, hint, completing, zen, inputRef } = props;
  const input = session.input;
  const result = session.result;
  const latex = session.expression.latex;
  const [focused, setFocused] = useState(true);

  const targetHtml = useMemo(() => renderMath(latex), [latex]);
  const width = Math.min(66, Math.max(26, Math.round(latex.length * 0.92) + 4));

  return (
    <section className={`typing ${completing ? 'completing' : ''}`} aria-label="Practice">
      <div className="target" key={latex}>
        <MathView html={targetHtml} className="target-math" label="Expression to type" />
      </div>

      <div className="entry" style={{ width: `min(100%, ${width}ch)` }}>
        <InputLine
          input={input}
          correct={result.correctChars}
          caret={settings.caret}
          smooth={settings.smoothCaret}
          focused={focused}
          version={props.version}
        />
        <textarea
          ref={inputRef}
          className="capture"
          value={input}
          onChange={(e) => props.onInput(e.target.value)}
          onKeyDown={props.onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSelect={(e) => {
            const t = e.currentTarget;
            if (t.selectionStart !== t.value.length) t.setSelectionRange(t.value.length, t.value.length);
          }}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          readOnly={completing}
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Type the LaTeX source of the expression"
          aria-invalid={result.state === 'error'}
        />
        {!focused && (
          <button className="focus-veil" onClick={() => inputRef.current?.focus()} tabIndex={-1}>
            click or press any key to focus
          </button>
        )}
        <Progress value={result.state === 'complete' ? 1 : result.progress / latex.length} error={result.state === 'error'} />
        {hint && <Hint source={latex} progress={result.state === 'error' ? result.progress : result.progress} />}
      </div>

      {settings.preview && <Preview input={input} />}

      {!zen && (
        <LiveStats
          session={session}
          last={props.last}
          count={props.sessionCount}
          hint={hint}
          onReveal={props.onReveal}
          onCopyLast={props.onCopyLast}
          copied={props.copied}
        />
      )}
      <div className="sr-only" aria-live="polite">
        {props.last ? `Completed at ${Math.round(props.last.cpm)} characters per minute, ${Math.round(props.last.accuracy * 100)} percent accuracy.` : ''}
      </div>
    </section>
  );
}

interface InputLineProps {
  input: string;
  correct: number;
  caret: Settings['caret'];
  smooth: boolean;
  focused: boolean;
  version: number;
}

function InputLine({ input, correct, caret, smooth, focused, version }: InputLineProps) {
  const box = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const caretEl = useRef<HTMLDivElement>(null);
  const [idle, setIdle] = useState(true);

  useLayoutEffect(() => {
    const a = anchor.current;
    const c = caretEl.current;
    if (!a || !c) return;
    c.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
  }, [input, version]);

  useEffect(() => {
    setIdle(false);
    const t = setTimeout(() => setIdle(true), 650);
    return () => clearTimeout(t);
  }, [input]);

  // Keep the caret in place when the layout width changes.
  useEffect(() => {
    const b = box.current;
    if (!b) return;
    const ro = new ResizeObserver(() => {
      const a = anchor.current;
      const c = caretEl.current;
      if (a && c) c.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
    });
    ro.observe(b);
    return () => ro.disconnect();
  }, []);

  const ok = input.slice(0, correct);
  const bad = input.slice(correct);
  return (
    <div ref={box} className={`input-line ${input ? '' : 'empty'}`} aria-hidden="true">
      <span className="ok">{ok}</span>
      {bad && <span className="bad">{bad}</span>}
      <span ref={anchor} className="anchor" />
      {!input && <span className="placeholder">type the latex</span>}
      <div
        ref={caretEl}
        className={`caret caret-${caret} ${smooth ? 'smooth' : ''} ${idle ? 'idle' : ''} ${focused ? '' : 'hidden'}`}
      />
    </div>
  );
}

function Progress({ value, error }: { value: number; error: boolean }) {
  return (
    <div className={`progress ${error ? 'error' : ''}`} aria-hidden="true">
      <div className="progress-fill" style={{ transform: `scaleX(${Math.max(0, Math.min(1, value))})` }} />
    </div>
  );
}

function Hint({ source, progress }: { source: string; progress: number }) {
  return (
    <div className="hint" aria-label={`Source: ${source}`}>
      <span className="hint-done">{source.slice(0, progress)}</span>
      <span className="hint-next">{source.slice(progress)}</span>
    </div>
  );
}

const Preview = memo(function Preview({ input }: { input: string }) {
  const deferred = useDeferredValue(input);
  const lastGood = useRef('');
  const html = useMemo(() => renderPreview(deferred), [deferred]);
  const stale = html === null;
  if (html !== null) lastGood.current = html;
  return (
    <div className={`preview ${stale ? 'stale' : ''} ${deferred.trim() ? '' : 'blank'}`} aria-hidden="true">
      <MathView html={lastGood.current} minScale={0.45} />
    </div>
  );
});

interface LiveStatsProps {
  session: TypingSession;
  last: LastResult | null;
  count: number;
  hint: boolean;
  onReveal: () => void;
  onCopyLast: () => void;
  copied: boolean;
}

function LiveStats({ session, last, count, hint, onReveal, onCopyLast, copied }: LiveStatsProps) {
  const [, tick] = useState(0);
  const typing = session.started && !session.completed;
  useEffect(() => {
    if (!typing) return;
    const id = setInterval(() => tick((n) => n + 1), 400);
    return () => clearInterval(id);
  }, [typing]);

  const showLive = typing;
  const cpm = showLive ? session.cpm(performance.now()) : (last?.cpm ?? 0);
  const acc = showLive ? session.accuracy : (last?.accuracy ?? 1);
  const visible = showLive || last;

  return (
    <div className={`live ${visible ? '' : 'quiet'}`}>
      <span className={`live-cpm ${!showLive && last?.best ? 'best' : ''}`} title="characters per minute">
        <b>{visible ? Math.round(cpm) : '–'}</b> cpm
      </span>
      <span title="accuracy">
        <b>{visible ? Math.round(acc * 100) : '–'}</b>% acc
      </span>
      <span title="completed this session">
        <b>{count}</b> done
      </span>
      {!showLive && last?.best && <span className="pb">new best</span>}
      {!showLive && last?.assisted && <span className="assisted-tag">assisted</span>}
      <span className="live-actions">
        {!hint && (
          <button className="ghost" onClick={onReveal} title="reveal source (ctrl+h)">
            <EyeIcon /> <span>reveal</span>
          </button>
        )}
        {last && (
          <button className="ghost" onClick={onCopyLast} title="copy last expression's LaTeX (ctrl+y)">
            {copied ? <CheckIcon /> : <CopyIcon />} <span>{copied ? 'copied' : 'copy last'}</span>
          </button>
        )}
      </span>
    </div>
  );
}
