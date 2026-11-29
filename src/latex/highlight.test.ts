import { describe, expect, it } from 'vitest';
import { syntaxClasses, syntaxRuns, COMMAND, STRUCTURE, PLAIN } from './highlight';

describe('syntax highlighting', () => {
  it('classifies commands, structure and plain text', () => {
    const src = String.raw`\frac{a}{b}^2 \\ x`;
    const c = syntaxClasses(src);
    expect([...c.slice(0, 5)]).toEqual([COMMAND, COMMAND, COMMAND, COMMAND, COMMAND]);
    expect(c[5]).toBe(STRUCTURE); // {
    expect(c[6]).toBe(PLAIN); // a
    expect(c[11]).toBe(STRUCTURE); // ^
    expect(c[14]).toBe(STRUCTURE); // \\ is a row separator
    expect(c[src.length - 1]).toBe(PLAIN);
  });

  it('leaves text-mode content plain', () => {
    const src = String.raw`\text{a_b}`;
    const c = syntaxClasses(src);
    expect(c[src.indexOf('_')]).toBe(PLAIN);
  });

  it('splits into runs covering the range', () => {
    const src = String.raw`x^{\alpha}`;
    const runs = syntaxRuns(syntaxClasses(src), 0, src.length);
    expect(runs.map((r) => src.slice(r.from, r.to))).toEqual(['x', '^{', '\\alpha', '}']);
  });
});
