/**
 * Difficulty classification. Difficulty measures how hard an expression is
 * to transcribe, from structural metrics of its source. A score sets the
 * band, and certain constructs set a floor (an environment is never "easy").
 */
import { parseStructure, walk } from '../latex/structure';
import { tokenize } from '../latex/tokenize';
import type { Level } from './types';

export interface Metrics {
  chars: number;
  tokens: number;
  commands: number;
  uncommon: number;
  depth: number;
  fractions: number;
  scripts: number;
  delimiters: number;
  leftRight: number;
  environments: number;
  cells: number;
  accents: number;
  bigOps: number;
  functions: number;
  advanced: number;
}

const BIG_OPS = new Set([
  '\\int', '\\iint', '\\iiint', '\\oint', '\\sum', '\\prod', '\\coprod', '\\lim', '\\limsup', '\\liminf',
  '\\bigcup', '\\bigcap', '\\bigoplus', '\\bigotimes', '\\sup', '\\inf',
]);

const FUNCTIONS = new Set([
  '\\sin', '\\cos', '\\tan', '\\cot', '\\sec', '\\csc', '\\arcsin', '\\arccos', '\\arctan', '\\sinh', '\\cosh',
  '\\tanh', '\\coth', '\\log', '\\ln', '\\exp', '\\det', '\\max', '\\min', '\\gcd', '\\deg', '\\dim', '\\ker',
  '\\arg', '\\Pr', '\\hom', '\\lg', '\\operatorname',
]);

const ACCENTS = new Set([
  '\\hat', '\\widehat', '\\tilde', '\\widetilde', '\\bar', '\\vec', '\\dot', '\\ddot', '\\check', '\\breve',
  '\\acute', '\\grave', '\\mathring', '\\overline', '\\underline', '\\overrightarrow', '\\overleftarrow',
]);

const FRACTIONS = new Set(['\\frac', '\\dfrac', '\\tfrac', '\\cfrac', '\\binom', '\\dbinom', '\\tbinom', '\\sqrt']);

/** Constructs that mark an expression as at least "hard". */
const ADVANCED = new Set([
  '\\left', '\\langle', '\\rangle', '\\lfloor', '\\rfloor', '\\lceil', '\\rceil', '\\mathbb', '\\mathcal',
  '\\mathfrak', '\\mathscr', '\\oint', '\\iint', '\\iiint', '\\cfrac', '\\overbrace', '\\underbrace',
  '\\xrightarrow', '\\xleftarrow', '\\binom', '\\dbinom', '\\nabla', '\\partial', '\\boldsymbol', '\\substack',
  '\\mathbf', '\\|', '\\lVert', '\\rVert', '\\otimes', '\\oplus',
]);

/** Everyday commands: Greek letters, basic operators and relations. */
const COMMON = new Set([
  '\\frac', '\\dfrac', '\\sqrt', '\\cdot', '\\times', '\\div', '\\pm', '\\mp', '\\leq', '\\geq', '\\le', '\\ge',
  '\\neq', '\\ne', '\\approx', '\\equiv', '\\infty', '\\to', '\\rightarrow', '\\int', '\\sum', '\\prod', '\\lim',
  '\\sin', '\\cos', '\\tan', '\\log', '\\ln', '\\exp', '\\dots', '\\ldots', '\\cdots', '\\in', '\\left', '\\right',
  '\\text', '\\alpha', '\\beta', '\\gamma', '\\delta', '\\epsilon', '\\varepsilon', '\\zeta', '\\eta', '\\theta',
  '\\iota', '\\kappa', '\\lambda', '\\mu', '\\nu', '\\xi', '\\pi', '\\rho', '\\sigma', '\\tau', '\\phi', '\\varphi',
  '\\chi', '\\psi', '\\omega', '\\Gamma', '\\Delta', '\\Theta', '\\Lambda', '\\Pi', '\\Sigma', '\\Phi', '\\Omega',
  '\\{', '\\}', '\\quad', '\\qquad', '\\implies', '\\iff', '\\circ', '\\prime', '\\,', '\\;', '\\!', '\\ ',
]);

const DELIMS = new Set(['(', ')', '[', ']', '|', '\\{', '\\}', '\\langle', '\\rangle', '\\lfloor', '\\rfloor', '\\lceil', '\\rceil', '\\|', '\\lvert', '\\rvert']);

export function measure(latex: string): Metrics {
  const m: Metrics = {
    chars: latex.replace(/\s+/g, '').length,
    tokens: 0,
    commands: 0,
    uncommon: 0,
    depth: 0,
    fractions: 0,
    scripts: 0,
    delimiters: 0,
    leftRight: 0,
    environments: 0,
    cells: 0,
    accents: 0,
    bigOps: 0,
    functions: 0,
    advanced: 0,
  };
  for (const t of tokenize(latex)) {
    if (t.kind === 'space' || t.kind === 'tspace') continue;
    m.tokens++;
    const v = t.value;
    if (t.kind === 'cmd') {
      if (v === '\\\\') {
        m.cells++;
        continue;
      }
      m.commands++;
      if (!COMMON.has(v)) m.uncommon++;
      if (BIG_OPS.has(v)) m.bigOps++;
      if (FUNCTIONS.has(v)) m.functions++;
      if (ACCENTS.has(v)) m.accents++;
      if (FRACTIONS.has(v)) m.fractions++;
      if (ADVANCED.has(v)) m.advanced++;
      if (v === '\\left') m.leftRight++;
      if (v === '\\begin') m.environments++;
    } else {
      if (v === '^' || v === '_') m.scripts++;
      if (v === '&') m.cells++;
    }
    if (DELIMS.has(v)) m.delimiters++;
  }
  let envDepth = 0;
  let maxEnv = 0;
  walk(parseStructure(latex), (item, depth) => {
    if (depth > m.depth) m.depth = depth;
    if (item.k === 'cmd' && item.tok.value === '\\begin') maxEnv = Math.max(maxEnv, ++envDepth);
    if (item.k === 'cmd' && item.tok.value === '\\end') envDepth--;
  });
  m.depth += maxEnv;
  return m;
}

export function score(m: Metrics): number {
  return (
    m.chars * 0.45 +
    m.commands * 1.1 +
    m.uncommon * 1.6 +
    Math.pow(m.depth, 1.4) * 2.5 +
    m.fractions * 2 +
    m.scripts * 0.9 +
    m.leftRight * 2.5 +
    m.environments * 8 +
    m.cells * 1 +
    m.accents * 1.5 +
    m.delimiters * 0.3
  );
}

/** Lower bounds of the score bands for medium, hard, expert, extreme. */
export const BANDS = [36, 58, 110, 140] as const;

export function floorOf(m: Metrics): Level {
  if (m.environments > 0) return 3;
  if (m.accents > 0 || m.advanced > 0) return 2;
  if (m.bigOps > 0 || m.functions > 0) return 1;
  return 0;
}

export function bandOf(s: number): Level {
  let level = 0;
  for (const b of BANDS) if (s >= b) level++;
  return level as Level;
}

export interface Classification {
  level: Level;
  score: number;
  metrics: Metrics;
}

export function classify(latex: string): Classification {
  const metrics = measure(latex);
  const s = score(metrics);
  const level = Math.max(floorOf(metrics), bandOf(s)) as Level;
  return { level, score: Math.round(s * 10) / 10, metrics };
}

/** Distinct commands in an expression, for mistake-weighted selection. */
export function commandsOf(latex: string): string[] {
  const out = new Set<string>();
  for (const t of tokenize(latex)) if (t.kind === 'cmd' && t.value.length > 2) out.add(t.value);
  return [...out];
}
