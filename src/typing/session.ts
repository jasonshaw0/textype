/**
 * Typing state for a single expression: input, match status, keystroke
 * accuracy, active time and mistake attribution. Pure logic, no React.
 */
import { compile, match, type MatchResult, type Pattern } from '../latex/pattern';
import { isRenderable } from '../latex/render';
import type { Expression } from '../generation/types';

/** Gaps longer than this between keystrokes count only up to this value. */
export const IDLE_CAP_MS = 20_000;

const STRUCTURAL: Record<string, string> = {
  '{': 'braces',
  '}': 'braces',
  '^': 'superscript',
  _: 'subscript',
  '&': 'alignment &',
  '\\\\': 'line break \\\\',
};

export class TypingSession {
  readonly expression: Expression;
  readonly pattern: Pattern;
  input = '';
  result: MatchResult;
  keystrokes = 0;
  correctKeystrokes = 0;
  activeMs = 0;
  assisted = false;
  completed = false;
  /** Mistakes attributed to commands while typing this expression. */
  mistakes: Record<string, number> = {};
  private lastEventAt: number | null = null;

  constructor(expression: Expression) {
    this.expression = expression;
    this.pattern = compile(expression.latex);
    this.result = match(this.pattern, '');
  }

  get started(): boolean {
    return this.keystrokes > 0;
  }

  /** Apply a new input value. Returns true if the expression was just completed. */
  update(value: string, now: number): boolean {
    if (this.completed) return false;
    const prev = this.input;
    if (value === prev) return false;
    // Cap input length so runaway typing can't stall matching.
    if (value.length > this.expression.latex.length * 2 + 60) return false;

    if (this.lastEventAt !== null) this.activeMs += Math.min(now - this.lastEventAt, IDLE_CAP_MS);
    this.lastEventAt = now;

    const prevResult = this.result;
    this.input = value;
    this.result = match(this.pattern, value);

    // Count inserted characters wherever they landed (typing can happen mid-text).
    let head = 0;
    while (head < prev.length && head < value.length && prev[head] === value[head]) head++;
    let tail = 0;
    while (tail < prev.length - head && tail < value.length - head && prev[prev.length - 1 - tail] === value[value.length - 1 - tail]) tail++;
    for (let i = head; i < value.length - tail; i++) {
      if (/\s/.test(value[i])) continue;
      this.keystrokes++;
      if (i < this.result.correctChars) this.correctKeystrokes++;
    }

    if (this.result.state === 'error' && prevResult.state !== 'error') {
      const key = attribute(this.result);
      if (key) this.mistakes[key] = (this.mistakes[key] ?? 0) + 1;
    }

    if (this.result.state === 'complete' && isRenderable(value)) {
      this.completed = true;
      return true;
    }
    return false;
  }

  /** Stop the clock (e.g. window lost focus). */
  pause(): void {
    this.lastEventAt = null;
  }

  reset(): void {
    this.input = '';
    this.result = match(this.pattern, '');
    this.keystrokes = 0;
    this.correctKeystrokes = 0;
    this.activeMs = 0;
    this.completed = false;
    this.lastEventAt = null;
  }

  /** Characters that count toward CPM: input with whitespace runs collapsed. */
  get typedChars(): number {
    return this.input.replace(/\s+/g, ' ').trim().length;
  }

  get accuracy(): number {
    return this.keystrokes ? this.correctKeystrokes / this.keystrokes : 1;
  }

  /** Characters per minute over the active typing time. */
  cpm(now?: number): number {
    let ms = this.activeMs;
    if (now !== undefined && this.lastEventAt !== null && !this.completed) ms += Math.min(now - this.lastEventAt, IDLE_CAP_MS);
    if (ms < 1000) return 0;
    const chars = this.completed ? this.typedChars : Math.min(this.typedChars, this.result.correctChars);
    return (chars / ms) * 60_000;
  }
}

/** Which command (or structure) a mistake belongs to. */
export function attribute(r: MatchResult): string | null {
  const exp = r.expected[0];
  if (exp && exp.startsWith('\\') && exp.length > 2 && /^\\[a-zA-Z]+$/.test(exp)) return exp;
  if (r.context) return r.context;
  if (exp && STRUCTURAL[exp]) return STRUCTURAL[exp];
  return null;
}
