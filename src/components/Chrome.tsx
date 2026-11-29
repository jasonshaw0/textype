/** Header, difficulty selector, footer, theme menu and preferences. */
import { useEffect, useRef, useState } from 'react';
import { LEVELS, type Level } from '../generation/types';
import { THEMES, applyTheme } from '../theme/themes';
import { MATH_FONTS, applyMathFont } from '../theme/mathfonts';
import { renderMath } from '../latex/render';
import type { Settings, CaretStyle } from '../stats/settings';
import { ChartIcon, ExpandIcon, FontIcon, HelpIcon, SlidersIcon, ThemeIcon } from './icons';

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
  onHelp: () => void;
  statsOpen: boolean;
  onHome: () => void;
}

export function Header({ onStats, onZen, onHelp, statsOpen, onHome }: HeaderProps) {
  return (
    <header className="header">
      <div className="brand">
        <button className="logo-button" onClick={onHome} aria-label="textype, back to practice">
          <Logo />
        </button>
        <a className="credit" href="https://www.typelatex.com/" target="_blank" rel="noopener noreferrer">
          Inspired by TypeLatex↗
        </a>
      </div>
      <nav className="header-actions" aria-label="Views">
        <button className={`icon ${statsOpen ? 'active' : ''}`} onClick={onStats} title="statistics (ctrl+i)" aria-label="Statistics" aria-pressed={statsOpen}>
          <ChartIcon />
        </button>
        <button className="icon" onClick={onZen} title="zen mode (ctrl+shift+f)" aria-label="Zen mode">
          <ExpandIcon />
        </button>
        <button className="icon" onClick={onHelp} title="how it works" aria-label="How it works" aria-haspopup="dialog">
          <HelpIcon />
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

interface PickerItem {
  id: string;
  name: string;
}

interface PickerProps {
  label: string;
  icon: React.ReactNode;
  items: readonly PickerItem[];
  value: string;
  /** Apply an item temporarily (hover/arrow preview) or permanently. */
  apply: (id: string) => void;
  renderSample: (item: PickerItem) => React.ReactNode;
  onChange: (id: string) => void;
  onClose: () => void;
}

/** A compact listbox that previews each option live while you browse. */
function PickerMenu({ label, icon, items, value, apply, renderSample, onChange, onClose }: PickerProps) {
  const { open, setOpen, ref } = usePopover();
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const current = items.find((t) => t.id === value) ?? items[0];

  useEffect(() => {
    if (open) {
      setActive(Math.max(0, items.findIndex((t) => t.id === value)));
      requestAnimationFrame(() => listRef.current?.focus());
    } else {
      apply(value);
    }
  }, [open, value, items, apply]);

  const close = (restoreFocus = true) => {
    setOpen(false);
    apply(value);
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
      const n = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      setActive(n);
      apply(items[n].id);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(items[active].id);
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
      <button className="footer-button" onClick={() => (open ? close() : setOpen(true))} aria-haspopup="listbox" aria-expanded={open} title={label}>
        {icon}
        <span>{current.name}</span>
      </button>
      {open && (
        <ul
          ref={listRef}
          className="popover picker-list"
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${label}-${items[active].id}`}
          onKeyDown={onKey}
          onMouseLeave={() => apply(value)}
        >
          {items.map((t, i) => (
            <li
              key={t.id}
              id={`${label}-${t.id}`}
              role="option"
              aria-selected={t.id === value}
              className={`${i === active ? 'focus' : ''} ${t.id === value ? 'current' : ''}`}
              onMouseEnter={() => {
                setActive(i);
                apply(t.id);
              }}
              onClick={() => choose(t.id)}
            >
              {renderSample(t)}
              {t.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ThemeMenu({ theme, onChange, onClose }: { theme: string; onChange: (t: string) => void; onClose: () => void }) {
  return (
    <PickerMenu
      label="theme"
      icon={<ThemeIcon />}
      items={THEMES}
      value={theme}
      apply={applyTheme}
      onChange={onChange}
      onClose={onClose}
      renderSample={(t) => (
        <span className="swatch" data-theme={t.id} aria-hidden="true">
          <i style={{ background: 'var(--text)' }} />
          <i style={{ background: 'var(--accent)' }} />
          <i style={{ background: 'var(--error)' }} />
        </span>
      )}
    />
  );
}

const FONT_SAMPLE = renderMath(String.raw`\alpha x^{2}`);

export function MathFontMenu({ font, onChange, onClose }: { font: string; onChange: (f: string) => void; onClose: () => void }) {
  return (
    <PickerMenu
      label="math font"
      icon={<FontIcon />}
      items={MATH_FONTS}
      value={font}
      apply={applyMathFont}
      onChange={onChange}
      onClose={onClose}
      renderSample={(f) => <span className="font-sample" data-mathfont={f.id} aria-hidden="true" dangerouslySetInnerHTML={{ __html: FONT_SAMPLE }} />}
    />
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
        <MathFontMenu font={settings.mathFont} onChange={(mathFont) => onSettings({ mathFont })} onClose={onRefocus} />
        <ThemeMenu theme={settings.theme} onChange={(theme) => onSettings({ theme })} onClose={onRefocus} />
      </div>
    </footer>
  );
}
