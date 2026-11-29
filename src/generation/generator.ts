/**
 * Expression generator. Draws from the curated corpus and parameterised
 * templates, verifies each candidate (mathematical check, renderability,
 * difficulty), avoids recent repeats, and leans gently toward commands the
 * user often mistypes.
 */
import { Rng } from './rng';
import { classify, commandsOf } from './difficulty';
import { CURATED } from './curated';
import { TEMPLATES } from './templates';
import type { Template } from './template';
import type { CuratedItem, Expression, Level } from './types';
import { isRenderable } from '../latex/render';
import { tokenize } from '../latex/tokenize';

const DEFAULT_POOLS: Record<string, string[]> = {
  x: ['x', 't', 'u', 's'],
  t: ['t', 's', '\\tau'],
  n: ['n', 'm', 'N'],
  k: ['k', 'j', 'm'],
  z: ['z', 'w', '\\zeta'],
};

interface Source {
  id: string;
  kind: 'curated' | 'template';
  /** Level the source most often produces. */
  level: Level;
  commands: string[];
  make(rng: Rng): { latex: string; check?: () => boolean };
  /** For templates: per-level acceptance estimate. */
  hits?: number[];
}

const PLACEHOLDER = /@([a-zA-Z])/g;

/** Substitute bound-variable placeholders, avoiding names already in use. */
export function instantiate(item: CuratedItem, rng: Rng | null): string {
  if (!item.latex.includes('@')) return item.latex;
  const used = new Set<string>();
  for (const t of tokenize(item.latex.replace(PLACEHOLDER, ' '))) if (t.kind !== 'space') used.add(t.value);
  const chosen = new Map<string, string>();
  return item.latex.replace(PLACEHOLDER, (_, letter: string, offset: number, str: string) => {
    let pick = chosen.get(letter);
    if (!pick) {
      const pool = (item.vars?.[letter] ?? DEFAULT_POOLS[letter] ?? [letter]).filter(
        (c) => !used.has(c) && ![...chosen.values()].includes(c),
      );
      const options = pool.length ? pool : [item.vars?.[letter]?.[0] ?? letter];
      pick = rng ? rng.pick(options) : options[0];
      chosen.set(letter, pick);
    }
    // A command followed by a letter needs a separating space.
    const after = str[offset + 2] ?? '';
    let out = pick.startsWith('\\') && /[a-zA-Z]/.test(after) ? `${pick} ` : pick;
    if (/^[a-zA-Z]/.test(pick) && /\\[a-zA-Z]+$/.test(str.slice(0, offset))) out = ` ${out}`;
    return out;
  });
}

let curatedSources: Source[] | null = null;
let templateSources: Source[] | null = null;

function buildSources() {
  if (curatedSources && templateSources) return;
  curatedSources = CURATED.map((item) => {
    const latex = instantiate(item, null);
    return {
      id: item.id,
      kind: 'curated' as const,
      level: classify(latex).level,
      commands: commandsOf(latex),
      make: (rng: Rng) => ({ latex: instantiate(item, rng) }),
    };
  });
  templateSources = TEMPLATES.map((t: Template) => {
    const sample = new Rng(t.id);
    const commands = new Set<string>();
    for (let i = 0; i < 4; i++) for (const c of commandsOf(t.generate(sample).latex)) commands.add(c);
    const hits = [0, 0, 0, 0, 0].map((_, l) => (l === t.level ? 1 : Math.abs(l - t.level) === 1 ? 0.35 : 0));
    return { id: t.id, kind: 'template' as const, level: t.level, commands: [...commands], make: (rng: Rng) => t.generate(rng), hits };
  });
}

export function allSources(): Source[] {
  buildSources();
  return [...curatedSources!, ...templateSources!];
}

export interface SeenEntry {
  /** Source id. */
  s: string;
  /** LaTeX. */
  l: string;
}

export interface GeneratorOptions {
  seed?: number | string;
  /** Mistake counts per command, used for adaptive weighting. */
  mistakes?: () => Record<string, number>;
  /** Previously produced expressions (oldest first), to avoid repeats across sessions. */
  seen?: SeenEntry[];
}

export class ExpressionGenerator {
  private rng: Rng;
  private history: SeenEntry[];
  private latexSet: Set<string>;
  /** Position in the history at which each source was last used. */
  private lastUsed = new Map<string, number>();
  private counter = 0;
  private hits = new Map<string, number[]>();
  private curatedPerLevel = [0, 0, 0, 0, 0];
  private mistakes: () => Record<string, number>;

  static readonly SOURCE_WINDOW = 14;
  static readonly HISTORY = 300;

  constructor(opts: GeneratorOptions = {}) {
    buildSources();
    this.rng = new Rng(opts.seed ?? Date.now());
    this.mistakes = opts.mistakes ?? (() => ({}));
    for (const t of templateSources!) this.hits.set(t.id, [...t.hits!]);
    for (const c of curatedSources!) this.curatedPerLevel[c.level]++;
    this.history = (opts.seen ?? []).filter((e) => e && typeof e.s === 'string' && typeof e.l === 'string').slice(-ExpressionGenerator.HISTORY);
    this.latexSet = new Set(this.history.map((e) => e.l));
    for (const e of this.history) this.lastUsed.set(e.s, this.counter++);
  }

  /** Recently produced expressions, oldest first. */
  get seen(): SeenEntry[] {
    return [...this.history];
  }

  private candidates(level: Level): Source[] {
    const out: Source[] = [];
    for (const s of curatedSources!) if (s.level === level) out.push(s);
    for (const s of templateSources!) if ((this.hits.get(s.id)![level] ?? 0) > 0.02) out.push(s);
    return out;
  }

  private weight(s: Source, level: Level, focus: Map<string, number>): number {
    let w = s.kind === 'curated' ? 1 : 3.2 * this.hits.get(s.id)![level];
    if (focus.size) {
      let f = 0;
      for (const c of s.commands) f += focus.get(c) ?? 0;
      w *= 1 + 2 * Math.min(1, f);
    }
    return w;
  }

  private focus(): Map<string, number> {
    const m = this.mistakes();
    const entries = Object.entries(m).filter(([, n]) => n >= 2);
    if (!entries.length) return new Map();
    const max = Math.max(...entries.map(([, n]) => n));
    return new Map(entries.map(([c, n]) => [c, n / max]));
  }

  /** A curated item returns only after most of its level's pool has been seen. */
  private cooling(s: Source, level: Level, window: number): boolean {
    const at = this.lastUsed.get(s.id);
    if (at === undefined) return false;
    const gap = this.counter - at;
    if (s.kind === 'template') return gap <= window;
    return gap <= Math.max(window, Math.floor(this.curatedPerLevel[level] * 0.7));
  }

  next(level: Level): Expression {
    const pool = this.candidates(level);
    const focus = this.focus();
    const window = Math.min(ExpressionGenerator.SOURCE_WINDOW, Math.floor(pool.length / 3));

    // Sources that failed during this call (wrong level, rejected check, repeat).
    const blocked = new Map<string, number>();
    const isBlocked = (s: Source) => (blocked.get(s.id) ?? 0) >= (s.kind === 'curated' ? 1 : 6);
    for (let attempt = 0; attempt < 120; attempt++) {
      const open = pool.filter((s) => !isBlocked(s));
      const fresh = open.filter((s) => !this.cooling(s, level, window));
      const from = fresh.length ? fresh : open.length ? open : pool;
      const source = this.rng.weighted(from, (s) => this.weight(s, level, focus));
      const fail = () => blocked.set(source.id, (blocked.get(source.id) ?? 0) + 1);
      let gen: { latex: string; check?: () => boolean };
      try {
        gen = source.make(this.rng);
      } catch {
        fail();
        continue;
      }
      if (gen.check && !gen.check()) {
        fail();
        continue;
      }
      const c = classify(gen.latex);
      const hits = this.hits.get(source.id);
      if (hits) {
        // Track how often each template lands on each level.
        for (let l = 0; l < 5; l++) hits[l] = hits[l] * 0.9 + (c.level === l ? 0.1 : 0);
      }
      const repeat = source.kind === 'template' ? this.latexSet.has(gen.latex) : this.recentlyExact(gen.latex);
      if (c.level !== level || repeat || !isRenderable(gen.latex)) {
        fail();
        continue;
      }
      return this.accept(source.id, gen.latex, c.level, c.score);
    }
    // Fallback: any curated item at this level.
    const fallback = curatedSources!.filter((s) => s.level === level);
    const s = this.rng.pick(fallback.length ? fallback : curatedSources!);
    const latex = s.make(this.rng).latex;
    const c = classify(latex);
    return this.accept(s.id, latex, c.level, c.score);
  }

  /** Exact repeats within the last 25 expressions are never allowed. */
  private recentlyExact(latex: string): boolean {
    for (let i = this.history.length - 1; i >= Math.max(0, this.history.length - 25); i--) if (this.history[i].l === latex) return true;
    return false;
  }

  private accept(sourceId: string, latex: string, level: Level, score: number): Expression {
    this.history.push({ s: sourceId, l: latex });
    this.latexSet.add(latex);
    if (this.history.length > ExpressionGenerator.HISTORY) {
      const old = this.history.shift()!;
      if (!this.history.some((e) => e.l === old.l)) this.latexSet.delete(old.l);
    }
    this.lastUsed.set(sourceId, this.counter++);
    return { sourceId, latex, level, score, commands: commandsOf(latex) };
  }
}
