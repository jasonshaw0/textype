/** Header, difficulty selector, footer, theme menu and preferences. */
import { useEffect, useRef, useState } from 'react';
import { LEVELS, type Level } from '../generation/types';
import { THEMES, applyTheme } from '../theme/themes';
import type { Settings, CaretStyle } from '../stats/settings';
import { ChartIcon, ExpandIcon, SlidersIcon, ThemeIcon } from './icons';

export function Logo() {
  return (
    <span className="logo" aria-label="textype">
      <span className="logo-tex" aria-hidden="true">
        T<span className="logo-e">E</span>X
      </span>
      <span className="logo-type" aria-hidden="true">
        type
      </span>
    </span>
  );
}

interface HeaderProps {
  onStats: () => void;
  onZen: () => void;
  statsOpen: boolean;
  onHome: () => void;
}

export function Header({ onStats, onZen, statsOpen, onHome }: HeaderProps) {
  return (
    <header className="header">
      <button className="logo-button" onClick={onHome} aria-label="textype, back to practice">
        <Logo />
      </button>
      <nav className="header-actions" aria-label="Views">
        <button className={`icon ${statsOpen ? 'active' : ''}`} onClick={onStats} title="statistics (ctrl+i)" aria-label="Statistics" aria-pressed={statsOpen}>
          <ChartIcon />
        </button>
        <button className="icon" onClick={onZen} title="zen mode (ctrl+shift+f)" aria-label="Zen mode">
          <ExpandIcon />
        </button>
      </nav>
    </header>
  );
}

export function DifficultyBar({ level, onChange }: { level: Level; onChange: (l: Level) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % LEVELS.length;
    if (e.key === 'ArrowLeft') next = (i + LEVELS.length - 1) % LEVELS.length;
    if (next >= 0) {
      e.preventDefault();
      onChange(next as Level);
      refs.current[next]?.focus();
    }
  };
  return (
    <div className="difficulty" role="radiogroup" aria-label="Difficulty">
      {LEVELS.map((name, i) => (
        <button
          key={name}
          ref={(el) => {
            refs.current[i] = el;
          }}
          role="radio"
          aria-checked={level === i}
          tabIndex={level === i ? 0 : -1}
          className={level === i ? 'active' : ''}
          onClick={() => onChange(i as Level)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [open]);
  return { open, setOpen, ref };
}

export function ThemeMenu({ theme, onChange, onClose }: { theme: string; onChange: (t: string) => void; onClose: () => void }) {
  const { open, setOpen, ref } = usePopover();
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (open) {
      const i = Math.max(0, THEMES.findIndex((t) => t.id === theme));
      setActive(i);
      requestAnimationFrame(() => listRef.current?.focus());
    } else {
      applyTheme(theme);
    }
  }, [open, theme]);

  const close = (restoreFocus = true) => {
    setOpen(false);
    applyTheme(theme);
    if (restoreFocus) onClose();
  };
  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
    onClose();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = (active + (e.key === 'ArrowDown' ? 1 : -1) + THEMES.length) % THEMES.length;
      setActive(n);
      applyTheme(THEMES[n].id);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(THEMES[active].id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  return (
    <div className="popover-wrap" ref={ref}>
      <button className="footer-button" onClick={() => (open ? close() : setOpen(true))} aria-haspopup="listbox" aria-expanded={open} title="theme">
        <ThemeIcon />
        <span>{theme}</span>
      </button>
      {open && (
        <ul
          ref={listRef}
          className="popover theme-list"
          role="listbox"
          tabIndex={-1}
          aria-label="Theme"
          aria-activedescendant={`theme-${THEMES[active].id}`}
          onKeyDown={onKey}
          onMouseLeave={() => applyTheme(theme)}
        >
          {THEMES.map((t, i) => (
            <li
              key={t.id}
              id={`theme-${t.id}`}
              role="option"
              aria-selected={t.id === theme}
              className={`${i === active ? 'focus' : ''} ${t.id === theme ? 'current' : ''}`}
              onMouseEnter={() => {
                setActive(i);
                applyTheme(t.id);
              }}
              onClick={() => choose(t.id)}
            >
              <span className="swatch" data-theme={t.id} aria-hidden="true">
                <i style={{ background: 'var(--bg)' }} />
                <i style={{ background: 'var(--text)' }} />
                <i style={{ background: 'var(--accent)' }} />
                <i style={{ background: 'var(--error)' }} />
              </span>
              {t.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const CARETS: CaretStyle[] = ['line', 'block', 'underline'];

export function Preferences({ settings, onChange, onClose }: { settings: Settings; onChange: (s: Partial<Settings>) => void; onClose: () => void }) {
  const { open, setOpen, ref } = usePopover();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) requestAnimationFrame(() => panel.current?.querySelector('button')?.focus());
  }, [open]);
  return (
    <div className="popover-wrap" ref={ref}>
      <button className="footer-button" onClick={() => setOpen(!open)} aria-haspopup="dialog" aria-expanded={open} title="preferences">
        <SlidersIcon />
        <span>caret</span>
      </button>
      {open && (
        <div
          ref={panel}
          className="popover prefs"
          role="dialog"
          aria-label="Preferences"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              setOpen(false);
              onClose();
            }
          }}
        >
          <div className="pref-row">
            <span>caret</span>
            <div className="seg">
              {CARETS.map((c) => (
                <button key={c} className={settings.caret === c ? 'active' : ''} aria-pressed={settings.caret === c} onClick={() => onChange({ caret: c })}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="pref-row">
            <span>smooth caret</span>
            <div className="seg">
              {[true, false].map((v) => (
                <button key={String(v)} className={settings.smoothCaret === v ? 'active' : ''} aria-pressed={settings.smoothCaret === v} onClick={() => onChange({ smoothCaret: v })}>
                  {v ? 'on' : 'off'}
                </button>
              ))}
            </div>
          </div>
          <div className="pref-row">
            <span>live preview</span>
            <div className="seg">
              {[true, false].map((v) => (
                <button key={String(v)} className={settings.preview === v ? 'active' : ''} aria-pressed={settings.preview === v} onClick={() => onChange({ preview: v })}>
                  {v ? 'on' : 'off'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Footer({ settings, onSettings, onRefocus }: { settings: Settings; onSettings: (s: Partial<Settings>) => void; onRefocus: () => void }) {
  return (
    <footer className="footer">
      <div className="keys" aria-label="Keyboard shortcuts">
        <span>
          <kbd>tab</kbd> next
        </span>
        <span>
          <kbd>esc</kbd> restart
        </span>
        <span>
          <kbd>ctrl</kbd>+<kbd>h</kbd> reveal
        </span>
      </div>
      <div className="footer-right">
        <Preferences settings={settings} onChange={onSettings} onClose={onRefocus} />
        <ThemeMenu theme={settings.theme} onChange={(theme) => onSettings({ theme })} onClose={onRefocus} />
      </div>
    </footer>
  );
}
