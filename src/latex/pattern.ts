/**
 * Compiles a target LaTeX expression into a pattern graph that accepts every
 * reasonable equivalent spelling, and matches (possibly incomplete) user input
 * against it.
 *
 * Accepted equivalences:
 *  - insignificant whitespace and spacing commands (\, \; \quad …)
 *  - optional braces around single-token arguments and scripts (x^{2} = x^2,
 *    \frac{1}{2} = \frac12)
 *  - either order of sub/superscripts (x_i^2 = x^2_i)
 *  - optional \left/\right (or \big-family sizing) around delimiters
 *  - command synonyms (\le = \leq, \to = \rightarrow, \dfrac = \frac …)
 */
import { canonical, spellings } from './synonyms';
import { ARITY, KEEP_BRACES, meaningfulTokens, parseTokens, type Item } from './structure';
import { SPACING, type Token } from './tokenize';

export type PNode =
  | { id: number; t: 'tok'; accept: Set<string>; spells: string[]; start: number; end: number; ctx: string | null }
  | { id: number; t: 'seq'; items: PNode[] }
  | { id: number; t: 'alt'; opts: PNode[] }
  | { id: number; t: 'eps' };

export interface Pattern {
  source: string;
  root: PNode;
  size: number;
}

const SPACING_LIST = [...SPACING].filter((s) => s.startsWith('\\'));
const BIG_LEFT = ['\\bigl', '\\Bigl', '\\biggl', '\\Biggl', '\\big', '\\Big', '\\bigg', '\\Bigg'];
const BIG_RIGHT = ['\\bigr', '\\Bigr', '\\biggr', '\\Biggr', '\\big', '\\Big', '\\bigg', '\\Bigg'];
const NOT_SIMPLE = new Set(['&', '\\\\', '#', '%', '\\left', '\\right', '\\middle', '{', '}']);

export function compile(source: string): Pattern {
  let nextId = 0;
  const tokens = meaningfulTokens(source);
  const items = parseTokens(tokens);

  const tok = (value: string, start: number, end: number, ctx: string | null): PNode => ({
    id: nextId++,
    t: 'tok',
    accept: new Set([canonical(value)]),
    spells: spellings(value),
    start,
    end,
    ctx,
  });
  const fromToken = (t: Token, ctx: string | null): PNode =>
    t.kind === 'tspace' ? tok(' ', t.start, t.end, ctx) : tok(t.value, t.start, t.end, ctx);
  const anyOf = (values: string[], at: number, ctx: string | null): PNode => ({
    id: nextId++,
    t: 'tok',
    accept: new Set(values.map(canonical)),
    spells: values,
    start: at,
    end: at,
    ctx,
  });
  const seq = (list: PNode[]): PNode => (list.length === 1 ? list[0] : { id: nextId++, t: 'seq', items: list });
  const alt = (opts: PNode[]): PNode => ({ id: nextId++, t: 'alt', opts });
  const eps = (): PNode => ({ id: nextId++, t: 'eps' });
  const opt = (n: PNode): PNode => alt([n, eps()]);

  const isSimple = (item: Item): boolean =>
    item.k === 'tok' &&
    item.tok.kind !== 'tspace' &&
    !NOT_SIMPLE.has(item.tok.value) &&
    ARITY[item.tok.value] === undefined;

  const envName = (it: Item): string | null => {
    if (it.k !== 'cmd' || (it.tok.value !== '\\begin' && it.tok.value !== '\\end')) return null;
    const arg = it.args[0];
    if (!arg || arg.k !== 'group') return null;
    return arg.body.map((b) => (b.k === 'tok' ? b.tok.value : '')).join('');
  };

  function compileSeq(list: Item[], ctx: string | null): PNode[] {
    // Tokens inside an environment body are attributed to that environment.
    const envs: string[] = [];
    return list.map((it) => {
      const name = envName(it);
      if (name && it.k === 'cmd' && it.tok.value === '\\end') envs.pop();
      const local = envs.length ? `\\begin{${envs[envs.length - 1]}}` : ctx;
      const node = compileItem(it, local);
      if (name && it.k === 'cmd' && it.tok.value === '\\begin') envs.push(name);
      return node;
    });
  }

  function compileGroup(item: Extract<Item, { k: 'group' }>, ctx: string | null): PNode {
    const open = fromToken(item.open, ctx);
    const close = item.close ? fromToken(item.close, ctx) : null;
    let body: PNode[];
    if (item.text) {
      // Leading/trailing spaces inside text are optional on both sides.
      const inner = [...item.body];
      while (inner.length && inner[0].k === 'tok' && inner[0].tok.kind === 'tspace') inner.shift();
      while (inner.length && inner[inner.length - 1].k === 'tok' && (inner[inner.length - 1] as { tok: Token }).tok.kind === 'tspace')
        inner.pop();
      const at = item.open.end;
      const endAt = item.close ? item.close.start : at;
      body = [opt(tok(' ', at, at, ctx)), ...compileSeq(inner, ctx), opt(tok(' ', endAt, endAt, ctx))];
    } else {
      body = compileSeq(item.body, ctx);
    }
    return seq([open, ...body, ...(close ? [close] : [])]);
  }

  /** An argument slot: braces optional when the content is a single simple token. */
  function compileArg(item: Item | null, ctx: string | null, keepBraces = false): PNode | null {
    if (!item) return null;
    if (!keepBraces) {
      let inner: Item | null = null;
      let braceStart = 0;
      let braceEnd = 0;
      if (item.k === 'group' && !item.text && item.body.length === 1 && isSimple(item.body[0]) && item.close) {
        inner = item.body[0];
        braceStart = item.open.start;
        braceEnd = item.close.end;
      } else if (isSimple(item)) {
        inner = item;
        braceStart = (item as { tok: Token }).tok.start;
        braceEnd = (item as { tok: Token }).tok.end;
      }
      if (inner) {
        const core = compileItem(inner, ctx);
        const braced = seq([tok('{', braceStart, braceStart, ctx), core, tok('}', braceEnd, braceEnd, ctx)]);
        return alt([braced, core]);
      }
    }
    return compileItem(item, ctx);
  }

  function compileItem(item: Item, ctx: string | null): PNode {
    switch (item.k) {
      case 'tok':
        return fromToken(item.tok, ctx);
      case 'group':
        return compileGroup(item, ctx);
      case 'cmd': {
        const name = item.tok.value;
        const env = envName(item);
        const innerCtx = env !== null ? `\\begin{${env}}` : name;
        const parts: PNode[] = [fromToken(item.tok, ctx ?? innerCtx)];
        if (item.opt) {
          parts.push(fromToken(item.opt.open, innerCtx));
          parts.push(...compileSeq(item.opt.body, innerCtx));
          if (item.opt.close) parts.push(fromToken(item.opt.close, innerCtx));
        }
        for (const a of item.args) {
          const c = compileArg(a, innerCtx, KEEP_BRACES.has(name));
          if (c) parts.push(c);
        }
        return seq(parts);
      }
      case 'scripts': {
        const part = (s: { op: Token; arg: Item | null }) => {
          const p: PNode[] = [fromToken(s.op, ctx)];
          const a = compileArg(s.arg, ctx);
          if (a) p.push(a);
          return seq(p);
        };
        const first = part(item.first);
        if (!item.second) return first;
        const second = part(item.second);
        return alt([seq([first, second]), seq([second, first])]);
      }
      case 'lr': {
        const body = seq(compileSeq(item.body, ctx).concat(item.body.length ? [] : [eps()]));
        const lctx = ctx ?? '\\left';
        const withLR: PNode[] = [fromToken(item.left, lctx)];
        if (item.ldelim) withLR.push(fromToken(item.ldelim, lctx));
        withLR.push(body);
        if (item.right) withLR.push(fromToken(item.right, lctx));
        if (item.rdelim) withLR.push(fromToken(item.rdelim, lctx));
        const dot = item.ldelim?.value === '.' || item.rdelim?.value === '.';
        if (dot || !item.ldelim || !item.rdelim || !item.right) return seq(withLR);
        const plain = seq([
          opt(anyOf(BIG_LEFT, item.ldelim.start, lctx)),
          fromToken(item.ldelim, lctx),
          body,
          opt(anyOf(BIG_RIGHT, item.rdelim.start, lctx)),
          fromToken(item.rdelim, lctx),
        ]);
        return alt([seq(withLR), plain]);
      }
    }
  }

  const root = seq(compileSeq(items, null).concat(items.length ? [] : [eps()]));
  return { source, root, size: nextId };
}

export type MatchState = 'complete' | 'prefix' | 'error';

export interface MatchResult {
  state: MatchState;
  /** Number of leading input characters that are correct. */
  correctChars: number;
  /** Spellings expected at the first error (empty when input simply runs too long). */
  expected: string[];
  /** Enclosing command of the expected token, for mistake attribution. */
  context: string | null;
  /** How far into the target source the input has progressed. */
  progress: number;
}

interface Res {
  ends: number[];
  prefix: boolean;
}

const EMPTY: Res = { ends: [], prefix: false };

export function match(pattern: Pattern, input: string): MatchResult {
  const tokens = meaningfulTokens(input);
  const n = tokens.length;
  const memo = new Map<number, Res>();
  const stride = n + 1;
  let furthest = 0;
  const offsetAt = new Array<number>(n + 1).fill(-1);
  offsetAt[0] = 0;
  let partialOffset = -1;
  type TokNode = Extract<PNode, { t: 'tok' }>;
  const expectedAt = new Map<number, TokNode[]>();

  const last = n > 0 ? tokens[n - 1] : null;
  const partialLast = !!last?.partial;

  const tokenValue = (t: Token) => (t.kind === 'tspace' ? ' ' : t.value);

  function run(node: PNode, pos: number): Res {
    const key = node.id * stride + pos;
    const hit = memo.get(key);
    if (hit) return hit;
    let res: Res;
    switch (node.t) {
      case 'eps':
        res = { ends: [pos], prefix: false };
        break;
      case 'tok': {
        if (pos >= n) {
          res = { ends: [], prefix: true };
          break;
        }
        const t = tokens[pos];
        const v = tokenValue(t);
        if (pos === n - 1 && partialLast) {
          const exact = node.accept.has(canonical(v));
          const grows = node.spells.some((s) => s.length > v.length && s.startsWith(v));
          if (exact) {
            if (n > furthest) furthest = n;
            offsetAt[n] = Math.max(offsetAt[n], node.end);
          }
          if (grows) partialOffset = Math.max(partialOffset, Math.min(node.end, node.start + v.length));
          if (!exact && !grows) recordExpected(pos, node);
          res = { ends: exact ? [n] : [], prefix: grows };
          break;
        }
        if (node.accept.has(canonical(v))) {
          if (pos + 1 > furthest) furthest = pos + 1;
          offsetAt[pos + 1] = Math.max(offsetAt[pos + 1], node.end);
          res = { ends: [pos + 1], prefix: false };
        } else {
          recordExpected(pos, node);
          res = EMPTY;
        }
        break;
      }
      case 'seq': {
        let positions = [pos];
        let prefix = false;
        for (const child of node.items) {
          const next: number[] = [];
          for (const p of positions) {
            const r = run(child, p);
            if (r.prefix) prefix = true;
            for (const e of r.ends) if (!next.includes(e)) next.push(e);
          }
          positions = next;
          if (!positions.length) break;
        }
        res = { ends: positions, prefix };
        break;
      }
      case 'alt': {
        const ends: number[] = [];
        let prefix = false;
        for (const o of node.opts) {
          const r = run(o, pos);
          if (r.prefix) prefix = true;
          for (const e of r.ends) if (!ends.includes(e)) ends.push(e);
        }
        res = { ends, prefix };
        break;
      }
    }
    memo.set(key, res);
    return res;
  }

  function recordExpected(pos: number, node: TokNode) {
    let list = expectedAt.get(pos);
    if (!list) expectedAt.set(pos, (list = []));
    list.push(node);
  }

  const res = run(pattern.root, 0);
  const complete = res.ends.includes(n);

  if (complete) {
    return { state: 'complete', correctChars: input.length, expected: [], context: null, progress: pattern.source.length };
  }
  if (res.prefix) {
    let progress = Math.max(offsetAt[n] ?? -1, partialOffset);
    if (progress < 0) progress = 0;
    return { state: 'prefix', correctChars: input.length, expected: [], context: null, progress };
  }

  // Error: tokens [0, furthest) form a valid prefix.
  const bad = tokens[furthest];
  // A trailing `\` or `\qu` may still become an (ignored) spacing command.
  if (furthest === n - 1 && partialLast && bad && SPACING_LIST.some((s) => s.startsWith(bad.value))) {
    return { state: 'prefix', correctChars: input.length, expected: [], context: null, progress: Math.max(0, offsetAt[furthest]) };
  }
  const exp = expectedAt.get(furthest) ?? [];
  const expected: string[] = [];
  for (const e of exp) for (const s of e.spells) if (!expected.includes(s)) expected.push(s);
  let correctChars = bad ? bad.start : input.length;
  if (bad && bad.kind === 'cmd') {
    let best = 0;
    for (const s of expected) {
      let k = 0;
      while (k < s.length && k < bad.value.length && s[k] === bad.value[k]) k++;
      best = Math.max(best, k);
    }
    correctChars = best >= bad.value.length ? bad.end : bad.start + best;
  }
  const context = exp.find((e) => e.ctx)?.ctx ?? null;
  return {
    state: 'error',
    correctChars,
    expected: exp.length ? [exp[0].spells[0], ...expected.filter((s) => s !== exp[0].spells[0])] : [],
    context,
    progress: Math.max(0, offsetAt[furthest] ?? 0),
  };
}
