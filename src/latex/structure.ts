/**
 * Structural parse of LaTeX math source. Produces a light AST that knows
 * about groups, command arguments, sub/superscripts, \left…\right pairs and
 * environments. Used both to compile match patterns and to classify
 * difficulty.
 */
import { tokenize, isIgnorable, isTextCommand, type Token } from './tokenize';

/** Number of mandatory arguments for commands that take arguments. */
export const ARITY: Record<string, number> = {
  '\\frac': 2,
  '\\dfrac': 2,
  '\\tfrac': 2,
  '\\cfrac': 2,
  '\\binom': 2,
  '\\dbinom': 2,
  '\\tbinom': 2,
  '\\overset': 2,
  '\\underset': 2,
  '\\stackrel': 2,
  '\\sqrt': 1,
  '\\overline': 1,
  '\\underline': 1,
  '\\overbrace': 1,
  '\\underbrace': 1,
  '\\overrightarrow': 1,
  '\\overleftarrow': 1,
  '\\hat': 1,
  '\\widehat': 1,
  '\\tilde': 1,
  '\\widetilde': 1,
  '\\bar': 1,
  '\\vec': 1,
  '\\dot': 1,
  '\\ddot': 1,
  '\\check': 1,
  '\\breve': 1,
  '\\acute': 1,
  '\\grave': 1,
  '\\mathring': 1,
  '\\mathbb': 1,
  '\\mathcal': 1,
  '\\mathfrak': 1,
  '\\mathscr': 1,
  '\\mathrm': 1,
  '\\mathbf': 1,
  '\\mathit': 1,
  '\\mathsf': 1,
  '\\mathtt': 1,
  '\\boldsymbol': 1,
  '\\operatorname': 1,
  '\\pmod': 1,
  '\\pod': 1,
  '\\boxed': 1,
  '\\xrightarrow': 1,
  '\\xleftarrow': 1,
  '\\xleftrightarrow': 1,
  '\\xmapsto': 1,
  '\\substack': 1,
  '\\begin': 1,
  '\\end': 1,
  '\\text': 1,
  '\\textrm': 1,
  '\\textit': 1,
  '\\textbf': 1,
  '\\textsf': 1,
  '\\texttt': 1,
  '\\textnormal': 1,
  '\\mbox': 1,
};

/** Commands that accept an optional `[...]` argument before the mandatory ones. */
export const OPTIONAL_ARG = new Set(['\\sqrt', '\\xrightarrow', '\\xleftarrow']);

/** Arguments that must keep their braces (names, text). */
export const KEEP_BRACES = new Set([
  '\\begin',
  '\\end',
  '\\operatorname',
  '\\text',
  '\\textrm',
  '\\textit',
  '\\textbf',
  '\\textsf',
  '\\texttt',
  '\\textnormal',
  '\\mbox',
  '\\substack',
]);

export type Item =
  | { k: 'tok'; tok: Token }
  | { k: 'group'; open: Token; body: Item[]; close: Token | null; text: boolean }
  | { k: 'cmd'; tok: Token; opt: { open: Token; body: Item[]; close: Token | null } | null; args: (Item | null)[] }
  | { k: 'scripts'; first: Script; second: Script | null }
  | { k: 'lr'; left: Token; ldelim: Token | null; body: Item[]; right: Token | null; rdelim: Token | null };

export interface Script {
  op: Token;
  arg: Item | null;
}

export function meaningfulTokens(src: string): Token[] {
  return tokenize(src).filter((t) => !isIgnorable(t));
}

export function parseStructure(src: string): Item[] {
  return parseTokens(meaningfulTokens(src));
}

export function parseTokens(tokens: Token[]): Item[] {
  let i = 0;

  const peek = () => tokens[i];

  function parseSeq(stop: '}' | ']' | '\\right' | null): Item[] {
    const items: Item[] = [];
    let lastScript: Extract<Item, { k: 'scripts' }> | null = null;
    while (i < tokens.length) {
      const t = tokens[i];
      if (stop === '}' && t.value === '}' && t.kind === 'char') return items;
      if (stop === ']' && t.value === ']' && t.kind === 'char') return items;
      if (stop === '\\right' && t.value === '\\right') return items;
      if (stop === null && t.value === '}' && t.kind === 'char') {
        // Stray closing brace: keep as a literal token.
        items.push({ k: 'tok', tok: t });
        i++;
        lastScript = null;
        continue;
      }

      if ((t.value === '^' || t.value === '_') && t.kind === 'char' && !t.text) {
        i++;
        const script: Script = { op: t, arg: parseArg() };
        if (lastScript && lastScript.second === null && lastScript.first.op.value !== t.value) {
          lastScript.second = script;
          lastScript = null;
        } else {
          const item: Extract<Item, { k: 'scripts' }> = { k: 'scripts', first: script, second: null };
          items.push(item);
          lastScript = item;
        }
        continue;
      }

      lastScript = null;
      items.push(parseOne());
    }
    return items;
  }

  function parseGroup(text: boolean): Item {
    const open = tokens[i++];
    const body = parseSeq('}');
    const close = peek() && peek().value === '}' ? tokens[i++] : null;
    return { k: 'group', open, body, close, text };
  }

  function parseOne(): Item {
    const t = tokens[i];
    if (t.kind === 'char' && t.value === '{') return parseGroup(false);
    if (t.kind === 'cmd' && t.value === '\\left') {
      i++;
      const ldelim = i < tokens.length ? tokens[i++] : null;
      const body = parseSeq('\\right');
      let right: Token | null = null;
      let rdelim: Token | null = null;
      if (peek() && peek().value === '\\right') {
        right = tokens[i++];
        rdelim = i < tokens.length ? tokens[i++] : null;
      }
      return { k: 'lr', left: t, ldelim, body, right, rdelim };
    }
    if (t.kind === 'cmd' && ARITY[t.value] !== undefined) {
      i++;
      let opt: Extract<Item, { k: 'cmd' }>['opt'] = null;
      if (OPTIONAL_ARG.has(t.value) && peek() && peek().value === '[') {
        const open = tokens[i++];
        const body = parseSeq(']');
        const close = peek() && peek().value === ']' ? tokens[i++] : null;
        opt = { open, body, close };
      }
      const args: (Item | null)[] = [];
      for (let a = 0; a < ARITY[t.value]; a++) args.push(parseArg(isTextCommand(t.value)));
      return { k: 'cmd', tok: t, opt, args };
    }
    i++;
    return { k: 'tok', tok: t };
  }

  function parseArg(text = false): Item | null {
    if (i >= tokens.length) return null;
    const t = tokens[i];
    if (t.kind === 'char' && t.value === '{') return parseGroup(text);
    if (t.kind === 'char' && (t.value === '}' || t.value === ']')) return null;
    if (t.kind === 'cmd' && t.value === '\\right') return null;
    return parseOne();
  }

  const out = parseSeq(null);
  // Anything left (e.g. unmatched \right) is appended as plain tokens.
  while (i < tokens.length) out.push({ k: 'tok', tok: tokens[i++] });
  return out;
}

/** Walk every token item in source order, with nesting depth. */
export function walk(items: Item[], fn: (item: Item, depth: number) => void, depth = 0): void {
  for (const item of items) {
    fn(item, depth);
    switch (item.k) {
      case 'group':
        walk(item.body, fn, depth + 1);
        break;
      case 'cmd':
        if (item.opt) walk(item.opt.body, fn, depth + 1);
        for (const a of item.args) if (a) walk([a], fn, depth + 1);
        break;
      case 'scripts':
        if (item.first.arg) walk([item.first.arg], fn, depth + 1);
        if (item.second?.arg) walk([item.second.arg], fn, depth + 1);
        break;
      case 'lr':
        walk(item.body, fn, depth + 1);
        break;
    }
  }
}
