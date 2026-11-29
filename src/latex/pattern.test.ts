import { describe, expect, it } from 'vitest';
import { compile, match } from './pattern';

const state = (target: string, input: string) => match(compile(target), input).state;

describe('pattern matching', () => {
  it('accepts the exact source and every prefix', () => {
    const src = String.raw`\int_{0}^{\infty} e^{-x^{2}}\,dx = \frac{\sqrt{\pi}}{2}`;
    const p = compile(src);
    for (let i = 0; i < src.length; i++) {
      expect(match(p, src.slice(0, i)).state, src.slice(0, i)).toBe('prefix');
    }
    expect(match(p, src).state).toBe('complete');
  });

  it('ignores whitespace and spacing commands', () => {
    expect(state(String.raw`a + b = c`, 'a+b=c')).toBe('complete');
    expect(state(String.raw`\int f(x)\,dx`, String.raw`\int f(x) dx`)).toBe('complete');
    expect(state(String.raw`\int f(x) dx`, String.raw`\int f(x)\,dx`)).toBe('complete');
    expect(state(String.raw`a \quad b`, 'a b')).toBe('complete');
  });

  it('requires a separator between a control word and a letter', () => {
    expect(state(String.raw`\alpha x`, String.raw`\alphax`)).toBe('error');
    expect(state(String.raw`\alpha x`, String.raw`\alpha x`)).toBe('complete');
    expect(state(String.raw`\alpha 2`, String.raw`\alpha2`)).toBe('complete');
  });

  it('treats braces around single tokens as optional', () => {
    expect(state('x^{2}', 'x^2')).toBe('complete');
    expect(state('x^2', 'x^{2}')).toBe('complete');
    expect(state(String.raw`\frac{1}{2}`, String.raw`\frac12`)).toBe('complete');
    expect(state(String.raw`\frac{\pi}{2}`, String.raw`\frac\pi2`)).toBe('complete');
    expect(state(String.raw`\frac{a}{b}`, String.raw`\frac ab`)).toBe('complete');
    expect(state(String.raw`\sqrt{2}`, String.raw`\sqrt2`)).toBe('complete');
    expect(state(String.raw`\mathbb{R}`, String.raw`\mathbb R`)).toBe('complete');
  });

  it('keeps braces around multi-token groups', () => {
    expect(state('x^{10}', 'x^10')).toBe('error');
    expect(state(String.raw`\frac{12}{5}`, String.raw`\frac125`)).toBe('error');
  });

  it('accepts either script order', () => {
    expect(state('x_{i}^{2}', 'x^2_i')).toBe('complete');
    expect(state(String.raw`\sum_{k=1}^{n} k`, String.raw`\sum^{n}_{k=1} k`)).toBe('complete');
    expect(state(String.raw`\sum_{k=1}^{n} k`, String.raw`\sum^{n}`)).toBe('prefix');
  });

  it('accepts optional \\left/\\right and sizing commands', () => {
    const t = String.raw`\left( \frac{a}{b} \right)^{2}`;
    expect(state(t, String.raw`(\frac{a}{b})^2`)).toBe('complete');
    expect(state(t, String.raw`\bigl(\frac ab\bigr)^2`)).toBe('complete');
    expect(state(String.raw`(a+b)`, String.raw`\left(a+b\right)`)).toBe('error');
    // \left. must stay
    expect(state(String.raw`\left. f \right|_{0}^{1}`, String.raw`\left. f \right|_0^1`)).toBe('complete');
  });

  it('accepts synonyms', () => {
    expect(state(String.raw`a \leq b`, String.raw`a \le b`)).toBe('complete');
    expect(state(String.raw`x \to 0`, String.raw`x \rightarrow 0`)).toBe('complete');
    expect(state(String.raw`\frac{1}{2}`, String.raw`\dfrac{1}{2}`)).toBe('complete');
    expect(state(String.raw`\{ x \}`, String.raw`\lbrace x \rbrace`)).toBe('complete');
    expect(state(String.raw`|x|`, String.raw`\lvert x \rvert`)).toBe('complete');
  });

  it('treats a trailing control word as partial', () => {
    expect(state(String.raw`\alpha + 1`, String.raw`\al`)).toBe('prefix');
    expect(state(String.raw`\leq`, String.raw`\le`)).toBe('complete');
    expect(state(String.raw`a \leq b`, String.raw`a \le`)).toBe('prefix');
    expect(state(String.raw`x + \alpha`, String.raw`x+\alpha`)).toBe('complete');
    expect(state(String.raw`\alpha`, '\\')).toBe('prefix');
    expect(state('x', '\\a')).toBe('error');
    // A lone backslash may still become a spacing command.
    expect(state('x', '\\')).toBe('prefix');
  });

  it('localises errors to the offending character', () => {
    const p = compile(String.raw`\alpha + \beta`);
    const r = match(p, String.raw`\alpga + `);
    expect(r.state).toBe('error');
    expect(r.correctChars).toBe(4);
    expect(r.expected[0]).toBe('\\alpha');
    const r2 = match(compile('x^{2} + 1'), 'x^{3');
    expect(r2.correctChars).toBe(3);
    expect(r2.expected).toEqual(['2']);
  });

  it('attributes errors to the enclosing command', () => {
    const r = match(compile(String.raw`\frac{a}{b}`), String.raw`\frac{a}(`);
    expect(r.state).toBe('error');
    expect(r.context).toBe('\\frac');
    const m = match(compile(String.raw`\begin{pmatrix} a & b \end{pmatrix}`), String.raw`\begin{pmatrix} a \\`);
    expect(m.context).toBe('\\begin{pmatrix}');
  });

  it('handles text mode spacing', () => {
    const t = String.raw`f(x) = 1 \quad \text{if } x > 0`;
    expect(state(t, String.raw`f(x)=1 \text{if} x>0`)).toBe('complete');
    expect(state(String.raw`\text{for all}`, String.raw`\text{forall}`)).toBe('error');
    expect(state(String.raw`\text{for all}`, String.raw`\text{for  all}`)).toBe('complete');
  });

  it('handles environments', () => {
    const t = String.raw`\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}`;
    expect(state(t, String.raw`\begin{pmatrix}1&0\\0&1\end{pmatrix}`)).toBe('complete');
    expect(state(t, String.raw`\begin{pmatrix}1&0\\0&1\end{bmatrix}`)).toBe('error');
  });

  it('reports progress through the source', () => {
    const src = String.raw`\frac{a}{b} + c`;
    const p = compile(src);
    expect(match(p, String.raw`\frac{a}`).progress).toBe(8);
    expect(match(p, String.raw`\fr`).progress).toBe(3);
    expect(match(p, src).progress).toBe(src.length);
  });

  it('rejects input that runs past the end', () => {
    const r = match(compile('a+b'), 'a+bc');
    expect(r.state).toBe('error');
    expect(r.correctChars).toBe(3);
  });
});
