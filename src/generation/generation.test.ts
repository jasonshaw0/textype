import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { CURATED } from './curated';
import { TEMPLATES } from './templates';
import { ExpressionGenerator, instantiate, allSources } from './generator';
import { classify, commandsOf } from './difficulty';
import { Rng } from './rng';
import { Q, Poly, binom, totient, splitSquare } from './math';
import { compile, match } from '../latex/pattern';
import { meaningfulTokens } from '../latex/structure';
import type { Level } from './types';

const render = (latex: string) => katex.renderToString(latex, { displayMode: true, throwOnError: true, strict: 'ignore' });

/** A terse but equivalent spelling of the source: no optional spaces, no single-char script braces. */
function minify(src: string): string {
  let out = '';
  let prevWord = false;
  for (const t of meaningfulTokens(src)) {
    const v = t.kind === 'tspace' ? ' ' : t.value;
    if (prevWord && /^[a-zA-Z]/.test(v)) out += ' ';
    out += v;
    prevWord = t.kind === 'cmd' && /^\\[a-zA-Z]+$/.test(v);
  }
  return out.replace(/([\^_])\{([a-zA-Z0-9])\}/g, '$1$2');
}

const LEVELS: Level[] = [0, 1, 2, 3, 4];

describe('math helpers', () => {
  it('does exact rational arithmetic', () => {
    expect(new Q(2, 4).tex()).toBe('\\frac{1}{2}');
    expect(new Q(1, 2).add(new Q(1, 3)).tex()).toBe('\\frac{5}{6}');
    expect(new Q(-3, 6).tex()).toBe('-\\frac{1}{2}');
    expect(new Q(6, 3).tex()).toBe('2');
  });
  it('handles polynomials', () => {
    const p = new Poly([1, -2, 3]); // 3x^2 - 2x + 1
    expect(p.tex()).toBe('3x^{2} - 2x + 1');
    expect(p.derivative().tex()).toBe('6x - 2');
    expect(p.integral().derivative().sub(p).isZero()).toBe(true);
    expect(Poly.fromRoots([2, 3]).tex()).toBe('x^{2} - 5x + 6');
  });
  it('computes number theory values', () => {
    expect(binom(7, 3)).toBe(35);
    expect(totient(36)).toBe(12);
    expect(splitSquare(72)).toEqual([6, 2]);
  });
});

describe('curated corpus', () => {
  it('has unique ids and latex', () => {
    expect(new Set(CURATED.map((c) => c.id)).size).toBe(CURATED.length);
    expect(new Set(CURATED.map((c) => c.latex)).size).toBe(CURATED.length);
  });

  it('renders every item and every variable choice', () => {
    const rng = new Rng(1);
    for (const item of CURATED) {
      expect(() => render(instantiate(item, null)), item.id).not.toThrow();
      for (let i = 0; i < 3; i++) {
        const latex = instantiate(item, rng);
        expect(latex, item.id).not.toContain('@');
        expect(() => render(latex), `${item.id}: ${latex}`).not.toThrow();
      }
    }
  });

  it('accepts its own source, a minified spelling, and every prefix', () => {
    for (const item of CURATED) {
      const src = instantiate(item, null);
      const p = compile(src);
      expect(match(p, src).state, item.id).toBe('complete');
      expect(match(p, minify(src)).state, `${item.id}: ${minify(src)}`).toBe('complete');
      for (let i = 0; i < src.length; i += 3) {
        // A prefix may already be complete via a shorter synonym (\rang for \rangle).
        expect(match(p, src.slice(0, i)).state, `${item.id} @${i}`).not.toBe('error');
      }
    }
  });

  it('provides a meaningful pool at every difficulty', () => {
    const counts = [0, 0, 0, 0, 0];
    for (const s of allSources()) if (s.kind === 'curated') counts[s.level]++;
    for (const l of LEVELS) expect(counts[l], `level ${l}`).toBeGreaterThanOrEqual(30);
  });
});

describe('templates', () => {
  it('produce verified, renderable expressions', () => {
    for (const t of TEMPLATES) {
      const rng = new Rng(`test-${t.id}`);
      let ok = 0;
      for (let i = 0; i < 40; i++) {
        const g = t.generate(rng);
        if (g.check && !g.check()) continue; // constraint rejection, retried by the generator
        ok++;
        expect(() => render(g.latex), `${t.id}: ${g.latex}`).not.toThrow();
        expect(match(compile(g.latex), g.latex).state, `${t.id}: ${g.latex}`).toBe('complete');
      }
      expect(ok, t.id).toBeGreaterThanOrEqual(30);
    }
  });

  it('keep matrix products dimensionally consistent', () => {
    const t = TEMPLATES.find((x) => x.id === 't-matrix-product')!;
    const rng = new Rng(5);
    for (let i = 0; i < 50; i++) {
      const { latex } = t.generate(rng);
      const mats = [...latex.matchAll(/\\begin\{[pb]matrix\}(.*?)\\end\{[pb]matrix\}/g)].map((m) =>
        m[1].split('\\\\').map((r) => r.split('&').length),
      );
      const [a, b, c] = mats;
      expect(a[0]).toBe(b.length); // columns of A = rows of B
      expect(c.length).toBe(a.length);
      expect(c[0]).toBe(b[0]);
    }
  });
});

describe('generator', () => {
  it('is deterministic for a seed', () => {
    const a = new ExpressionGenerator({ seed: 42 });
    const b = new ExpressionGenerator({ seed: 42 });
    for (const l of LEVELS) for (let i = 0; i < 10; i++) expect(a.next(l).latex).toBe(b.next(l).latex);
  });

  for (const level of LEVELS) {
    it(`produces valid, correctly classified, non-repeating expressions at level ${level}`, () => {
      const gen = new ExpressionGenerator({ seed: `level-${level}` });
      const recent: string[] = [];
      const sources: string[] = [];
      for (let i = 0; i < 120; i++) {
        const e = gen.next(level);
        expect(e.level).toBe(level);
        expect(classify(e.latex).level).toBe(level);
        expect(recent.slice(-25).includes(e.latex), `repeat: ${e.latex}`).toBe(false);
        recent.push(e.latex);
        const window = sources.slice(level === 4 ? -5 : -8);
        expect(window.includes(e.sourceId), `source ${e.sourceId} repeated too soon`).toBe(false);
        sources.push(e.sourceId);
        expect(() => render(e.latex)).not.toThrow();
        const p = compile(e.latex);
        expect(match(p, e.latex).state).toBe('complete');
        expect(match(p, minify(e.latex)).state, minify(e.latex)).toBe('complete');
      }
    });
  }

  it('rejects altered expressions', () => {
    const gen = new ExpressionGenerator({ seed: 'mutate' });
    let tested = 0;
    for (const l of LEVELS) {
      for (let i = 0; i < 30; i++) {
        const e = gen.next(l);
        const idx = e.latex.search(/[0-9]/);
        if (idx < 0) continue;
        const d = Number(e.latex[idx]);
        const altered = e.latex.slice(0, idx) + String((d + 1) % 10) + e.latex.slice(idx + 1);
        expect(match(compile(e.latex), altered).state, altered).toBe('error');
        tested++;
      }
    }
    expect(tested).toBeGreaterThan(50);
  });

  it('scales difficulty monotonically', () => {
    const gen = new ExpressionGenerator({ seed: 'mono' });
    const means = LEVELS.map((l) => {
      let s = 0;
      for (let i = 0; i < 80; i++) s += gen.next(l).score;
      return s / 80;
    });
    for (let i = 1; i < 5; i++) expect(means[i]).toBeGreaterThan(means[i - 1] * 1.25);
  });

  it('leans toward frequently mistyped commands', () => {
    const count = (mistakes: Record<string, number>) => {
      const gen = new ExpressionGenerator({ seed: 'adaptive', mistakes: () => mistakes });
      let n = 0;
      for (let i = 0; i < 300; i++) if (commandsOf(gen.next(1).latex).includes('\\lim')) n++;
      return n;
    };
    expect(count({ '\\lim': 40 })).toBeGreaterThan(count({}) * 1.3);
  });

  it('avoids expressions seen in earlier sessions', () => {
    const first = new ExpressionGenerator({ seed: 9 });
    for (let i = 0; i < 20; i++) first.next(0);
    const seen = first.seen;
    const second = new ExpressionGenerator({ seed: 9, seen });
    const latex = seen.map((e) => e.l);
    for (let i = 0; i < 20; i++) expect(latex).not.toContain(second.next(0).latex);
  });
});
