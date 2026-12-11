import katex from 'katex';
import { tokenize } from './tokenize';

const OPTIONS: katex.KatexOptions = {
  displayMode: true,
  throwOnError: true,
  strict: 'ignore',
  trust: false,
  maxExpand: 200,
  maxSize: 20,
  output: 'htmlAndMathml',
};

const cache = new Map<string, string>();

/** Render LaTeX to HTML, throwing on invalid input. Results are cached. */
export function renderMath(latex: string): string {
  const hit = cache.get(latex);
  if (hit !== undefined) return hit;
  const html = katex.renderToString(latex, OPTIONS);
  if (cache.size > 400) cache.clear();
  cache.set(latex, html);
  return html;
}

const wrapCache = new Map<string, string[]>();

/**
 * Line-breakable renderings of LaTeX as display-style inline math, in order of
 * preference. The first (when the expression has several parts separated by
 * top-level \quad or \qquad) breaks only between those parts; the last lets
 * KaTeX also break after any top-level relation or binary operator.
 */
export function renderMathWrapping(latex: string): string[] {
  const hit = wrapCache.get(latex);
  if (hit !== undefined) return hit;
  const opts = { ...OPTIONS, displayMode: false };
  const parts = splitAtQuads(latex);
  const sources = [String.raw`\displaystyle ` + parts.join(String.raw`\allowbreak `)];
  if (parts.length > 1) sources.unshift(String.raw`\displaystyle ` + parts.map((p) => `{${p}}`).join(String.raw`\allowbreak `));
  const out: string[] = [];
  for (const src of sources) {
    try {
      out.push(katex.renderToString(src, opts));
    } catch {
      // A split inside \left...\right or an environment: skip this variant.
    }
  }
  if (out.length === 0) out.push(katex.renderToString(String.raw`\displaystyle ` + latex, opts));
  if (wrapCache.size > 400) wrapCache.clear();
  wrapCache.set(latex, out);
  return out;
}

/** Split after every \quad or \qquad outside any brace group. */
function splitAtQuads(latex: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let depth = 0;
  for (let i = 0; i < latex.length; i++) {
    const c = latex[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+|.)/.exec(latex.slice(i));
      const cmd = m ? m[0] : c;
      cur += cmd;
      i += cmd.length - 1;
      if (depth === 0 && (cmd === '\\quad' || cmd === '\\qquad')) {
        parts.push(cur);
        cur = '';
      }
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}') depth--;
    cur += c;
  }
  if (cur.trim()) parts.push(cur);
  else if (parts.length) parts[parts.length - 1] += cur;
  return parts;
}

export function isRenderable(latex: string): boolean {
  try {
    katex.renderToString(latex, { ...OPTIONS, output: 'html' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Best-effort completion of partial input so it can be previewed: drops a
 * dangling command or script operator and closes open groups, \left
 * delimiters and environments in the right order.
 */
export function autoClose(input: string): string {
  let src = input.replace(/\s+$/, '');
  const toks = tokenize(src).filter((t) => t.kind !== 'space');
  const last = toks[toks.length - 1];
  if (last && last.partial) {
    src = src.slice(0, last.start);
    toks.pop();
  }

  const stack: string[] = [];
  let cut = src.length;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.kind === 'cmd' && (t.value === '\\begin' || t.value === '\\end')) {
      let j = i + 1;
      let name = '';
      if (toks[j]?.value === '{') {
        j++;
        while (j < toks.length && toks[j].value !== '}') name += toks[j++].value;
      }
      if (j >= toks.length || toks[j].value !== '}') {
        cut = t.start;
        break;
      }
      if (t.value === '\\begin') stack.push(`\\end{${name}}`);
      else if (stack[stack.length - 1] === `\\end{${name}}`) stack.pop();
      i = j;
    } else if (t.kind === 'char' && t.value === '{') stack.push('}');
    else if (t.kind === 'char' && t.value === '}') {
      if (stack[stack.length - 1] === '}') stack.pop();
    } else if (t.value === '\\left' || t.value === '\\right') {
      if (i + 1 >= toks.length) {
        cut = t.start;
        break;
      }
      if (t.value === '\\left') stack.push('\\right.');
      else if (stack[stack.length - 1] === '\\right.') stack.pop();
      i++;
    }
  }
  let out = src.slice(0, cut).replace(/\s+$/, '');
  out = out.replace(/[\^_]$/, '');
  for (let i = stack.length - 1; i >= 0; i--) out += stack[i];
  return out;
}

/** Render user input for preview; returns null if it cannot be rendered. */
export function renderPreview(input: string): string | null {
  if (!input.trim()) return '';
  try {
    return katex.renderToString(input, OPTIONS);
  } catch {
    try {
      return katex.renderToString(autoClose(input), OPTIONS);
    } catch {
      return null;
    }
  }
}
