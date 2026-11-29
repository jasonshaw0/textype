import { useEffect, useMemo, useRef, useState } from 'react';
import { MathView } from './MathView';
import { SourceText } from './SourceText';
import { renderMath, renderPreview } from '../latex/render';
import { compile, match } from '../latex/pattern';
import { CloseIcon } from './icons';

interface Props {
  onClose: () => void;
}

const DEMO_TARGET = String.raw`\sqrt{x^{2} + y^{2}}`;

/** A scripted typing session: a typo, a fix, then completion. */
function demoFrames(): string[] {
  const frames: string[] = [];
  const typed = (s: string) => {
    for (let i = 1; i <= s.length; i++) frames.push(s.slice(0, i));
  };
  const hold = (n: number) => {
    for (let i = 0; i < n; i++) frames.push(frames[frames.length - 1]);
  };
  frames.push('');
  hold(4);
  typed(String.raw`\sqrt{x^3`);
  hold(7);
  frames.push(String.raw`\sqrt{x^`);
  hold(2);
  const rest = String.raw`2 + y^2}`;
  for (let i = 1; i <= rest.length; i++) frames.push(String.raw`\sqrt{x^` + rest.slice(0, i));
  hold(14);
  return frames;
}

const CHEATS: [string, string][] = [
  ['x^2', 'superscript'],
  ['x_i', 'subscript'],
  [String.raw`\frac{a}{b}`, 'fraction'],
  [String.raw`\sqrt{x}`, 'root'],
  [String.raw`\alpha \beta \pi`, 'greek'],
  [String.raw`\sum_{k=1}^{n} k`, 'sum'],
  [String.raw`\int_a^b f(x)\,dx`, 'integral'],
  [String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix}`, 'matrix'],
];

const SAME: [string, string][] = [
  ['x^2', 'x^{2}'],
  [String.raw`\frac12`, String.raw`\frac{1}{2}`],
  [String.raw`\le`, String.raw`\leq`],
  ['x_i^2', 'x^2_i'],
];

const LINKS: [string, string, string][] = [
  ['https://www.learnlatex.org/en/lesson-10', 'learnlatex.org', 'a gentle first lesson on maths'],
  ['https://www.overleaf.com/learn/latex/Mathematical_expressions', 'Overleaf guide', 'mathematical expressions, with examples'],
  ['https://en.wikibooks.org/wiki/LaTeX/Mathematics', 'Wikibooks', 'the long-form reference'],
  ['https://katex.org/docs/supported', 'KaTeX', 'every command this site can render'],
];

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function Demo() {
  const frames = useMemo(demoFrames, []);
  const pattern = useMemo(() => compile(DEMO_TARGET), []);
  const [i, setI] = useState(() => (reducedMotion() ? frames.length - 1 : 0));
  useEffect(() => {
    if (reducedMotion()) return;
    const id = setInterval(() => setI((n) => (n + 1) % frames.length), 120);
    return () => clearInterval(id);
  }, [frames]);
  const text = frames[i];
  const r = match(pattern, text);
  const preview = renderPreview(text) ?? '';
  const done = r.state === 'complete';
  return (
    <div className={`demo ${done ? 'done' : ''}`} aria-hidden="true">
      <MathView html={renderMath(DEMO_TARGET)} className="demo-target" />
      <div className="demo-input">
        <SourceText text={text} correct={r.correctChars} />
        <span className="demo-caret" />
      </div>
      <div className="demo-preview">
        <MathView html={preview} />
      </div>
    </div>
  );
}

export function HelpModal({ onClose }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const cheats = useMemo(() => CHEATS.map(([src, label]) => ({ src, label, html: renderMath(src) })), []);

  useEffect(() => {
    dialog.current?.focus();
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === 'Tab') {
      // Keep focus inside the dialog.
      const f = dialog.current?.querySelectorAll<HTMLElement>('a[href], button');
      if (!f || !f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className="modal" role="dialog" aria-modal="true" aria-labelledby="help-title" tabIndex={-1} onKeyDown={onKey}>
        <div className="modal-head">
          <h2 id="help-title">How it works</h2>
          <button ref={closeBtn} className="icon" onClick={onClose} aria-label="Close help">
            <CloseIcon />
          </button>
        </div>

        <Demo />
        <p className="modal-lede">
          Read the rendered expression, type the LaTeX that produces it. Mistakes turn red from the first wrong character; fix them with
          backspace or move back with the arrow keys. Match it and the next one appears.
        </p>

        <h3>Any reasonable spelling counts</h3>
        <ul className="same">
          {SAME.map(([a, b]) => (
            <li key={a}>
              <code>
                <SourceText text={a} />
              </code>
              <span className="eq">=</span>
              <code>
                <SourceText text={b} />
              </code>
            </li>
          ))}
        </ul>
        <p className="modal-note">
          Spaces and spacing commands like <code>\,</code> are optional, and so are <code>\left</code>/<code>\right</code>. Stuck? <kbd>ctrl</kbd>+
          <kbd>h</kbd> shows the source, and that expression is marked assisted.
        </p>

        <h3>New to LaTeX</h3>
        <ul className="cheats">
          {cheats.map((c) => (
            <li key={c.src}>
              <MathView html={c.html} className="cheat-math" />
              <code>
                <SourceText text={c.src} />
              </code>
              <span className="cheat-label">{c.label}</span>
            </li>
          ))}
        </ul>
        <ul className="links">
          {LINKS.map(([href, name, what]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                {name}↗
              </a>
              <span>{what}</span>
            </li>
          ))}
        </ul>

        <h3>Keys</h3>
        <ul className="keys-list">
          <li>
            <kbd>tab</kbd> next
          </li>
          <li>
            <kbd>esc</kbd> restart
          </li>
          <li>
            <kbd>ctrl</kbd>+<kbd>h</kbd> reveal
          </li>
          <li>
            <kbd>ctrl</kbd>+<kbd>y</kbd> copy last
          </li>
          <li>
            <kbd>ctrl</kbd>+<kbd>shift</kbd>+<kbd>↑↓</kbd> difficulty
          </li>
          <li>
            <kbd>ctrl</kbd>+<kbd>i</kbd> stats
          </li>
          <li>
            <kbd>ctrl</kbd>+<kbd>shift</kbd>+<kbd>f</kbd> zen
          </li>
        </ul>
      </div>
    </div>
  );
}
