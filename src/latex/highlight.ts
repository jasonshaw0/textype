/**
 * Restrained syntax classes for LaTeX source: commands, structural
 * characters, and everything else. One class per character.
 */
import { tokenize } from './tokenize';

export const PLAIN = 0;
export const COMMAND = 1;
export const STRUCTURE = 2;

const STRUCTURAL = new Set(['{', '}', '^', '_', '&', '[', ']']);

export function syntaxClasses(src: string): Uint8Array {
  const out = new Uint8Array(src.length);
  for (const t of tokenize(src)) {
    let cls = PLAIN;
    if (t.kind === 'cmd') cls = t.value === '\\\\' ? STRUCTURE : COMMAND;
    else if (t.kind === 'char' && !t.text && STRUCTURAL.has(t.value)) cls = STRUCTURE;
    else if (t.kind === 'char' && (t.value === '{' || t.value === '}')) cls = STRUCTURE;
    if (cls !== PLAIN) out.fill(cls, t.start, t.end);
  }
  return out;
}

export const SYNTAX_CLASS = ['', 'syn-cmd', 'syn-struct'] as const;

export interface Span {
  from: number;
  to: number;
  syntax: number;
}

/** Split [from, to) into runs of equal syntax class. */
export function syntaxRuns(classes: Uint8Array, from: number, to: number): Span[] {
  const runs: Span[] = [];
  let start = from;
  for (let i = from + 1; i <= to; i++) {
    if (i === to || classes[i] !== classes[start]) {
      runs.push({ from: start, to: i, syntax: classes[start] });
      start = i;
    }
  }
  return runs;
}
