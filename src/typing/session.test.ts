import { describe, expect, it } from 'vitest';
import { TypingSession } from './session';
import { autoClose, renderPreview } from '../latex/render';
import { classify, commandsOf } from '../generation/difficulty';

const expr = (latex: string) => {
  const c = classify(latex);
  return new TypingSession({ sourceId: 'test', latex, level: c.level, score: c.score, commands: commandsOf(latex) });
};

function typeOut(s: TypingSession, text: string, start = 0, step = 100) {
  let t = start;
  for (let i = 1; i <= text.length; i++) s.update(text.slice(0, i), (t += step));
  return t;
}

describe('typing session', () => {
  it('completes on an equivalent spelling and measures cpm', () => {
    const s = expr(String.raw`\frac{1}{2} + x^{2}`);
    typeOut(s, String.raw`\frac12+x^2`);
    expect(s.completed).toBe(true);
    expect(s.accuracy).toBe(1);
    // 11 chars over 10 intervals of 100ms → 660 cpm
    expect(Math.round(s.cpm())).toBe(660);
  });

  it('counts incorrect keystrokes and attributes mistakes', () => {
    const s = expr(String.raw`\alpha + \beta`);
    let t = typeOut(s, String.raw`\alpga`);
    expect(s.result.state).toBe('error');
    expect(s.mistakes['\\alpha']).toBe(1);
    // fix it
    s.update(String.raw`\alp`, (t += 100));
    t = typeOut(s, String.raw`\alpha + \beta`.slice(0), t);
    expect(s.completed).toBe(true);
    expect(s.accuracy).toBeLessThan(1);
  });

  it('accepts a fix made in the middle of the input', () => {
    const s = expr(String.raw`\frac{1}{2} + x`);
    let t = typeOut(s, String.raw`\frac{1}{3} + x`);
    expect(s.result.state).toBe('error');
    // move back, delete the 3, type 2
    s.update(String.raw`\frac{1}{} + x`, (t += 100));
    s.update(String.raw`\frac{1}{2} + x`, (t += 100));
    expect(s.completed).toBe(true);
    expect(s.keystrokes).toBe(String.raw`\frac{1}{3}+x`.length + 1);
  });

  it('ignores long idle gaps', () => {
    const s = expr('a + b');
    s.update('a', 0);
    s.update('a+', 100);
    s.update('a+b', 600_000);
    expect(s.activeMs).toBeLessThanOrEqual(100 + 20_000);
  });

  it('resets cleanly', () => {
    const s = expr('x + y');
    typeOut(s, 'x+');
    s.reset();
    expect(s.input).toBe('');
    expect(s.keystrokes).toBe(0);
    expect(s.result.state).toBe('prefix');
  });
});

describe('preview auto-close', () => {
  it('closes groups, delimiters and environments', () => {
    expect(autoClose(String.raw`\frac{a}{b`)).toBe(String.raw`\frac{a}{b}`);
    expect(autoClose(String.raw`\left( x`)).toBe(String.raw`\left( x\right.`);
    expect(autoClose(String.raw`\begin{pmatrix} 1 & 2`)).toBe(String.raw`\begin{pmatrix} 1 & 2\end{pmatrix}`);
    expect(autoClose(String.raw`x^`)).toBe('x');
    expect(autoClose(String.raw`x + \alp`)).toBe('x +');
    expect(autoClose(String.raw`x \begin{pma`)).toBe('x');
  });
  it('renders partial input', () => {
    expect(renderPreview(String.raw`\sqrt{x^{2} + `)).not.toBeNull();
    expect(renderPreview(String.raw`\begin{cases} x & y \\ `)).not.toBeNull();
    expect(renderPreview('')).toBe('');
  });
});
