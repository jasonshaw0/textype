import type { Rng } from './rng';
import type { Level } from './types';
import { Q } from './math';

export interface Generated {
  latex: string;
  /** Verifies the mathematical claim numerically or exactly. */
  check?: () => boolean;
}

export interface Template {
  id: string;
  /** Nominal difficulty; the classifier decides, this just guides selection. */
  level: Level;
  generate(rng: Rng): Generated;
}

export const VARS = ['x', 't', 'u', 's', 'y', 'z'];

/** `2x + 3y - z` from coefficients and variable names (zeros skipped). */
export function lin(coefs: number[], names: string[]): string {
  let out = '';
  coefs.forEach((c, i) => {
    if (c === 0) return;
    const mag = Math.abs(c) === 1 ? '' : String(Math.abs(c));
    if (!out) out = (c < 0 ? '-' : '') + mag + names[i];
    else out += (c < 0 ? ' - ' : ' + ') + mag + names[i];
  });
  return out || '0';
}

export function matrix(rows: (number | Q | string)[][], env = 'pmatrix'): string {
  const cell = (x: number | Q | string) => (typeof x === 'string' ? x : Q.of(x).tex());
  return `\\begin{${env}} ${rows.map((r) => r.map(cell).join(' & ')).join(' \\\\ ')} \\end{${env}}`;
}

export function matMul(a: number[][], b: number[][]): number[][] {
  return a.map((row) => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)));
}

export function det(m: number[][]): number {
  if (m.length === 1) return m[0][0];
  if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  let s = 0;
  for (let j = 0; j < m.length; j++) {
    const minor = m.slice(1).map((r) => r.filter((_, k) => k !== j));
    s += (j % 2 ? -1 : 1) * m[0][j] * det(minor);
  }
  return s;
}

export function randMatrix(rng: Rng, r: number, c: number, lo = -3, hi = 5): number[][] {
  return Array.from({ length: r }, () => Array.from({ length: c }, () => rng.int(lo, hi)));
}

/** A tuple like `(1, -2, 3)`. */
export const tuple = (xs: (number | Q)[]) => `(${xs.map((x) => Q.of(x).tex()).join(', ')})`;

/** Wrap negative numbers in parentheses for products: `(-3)`. */
export const paren = (n: number) => (n < 0 ? `(${n})` : String(n));
