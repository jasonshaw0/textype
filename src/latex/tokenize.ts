/**
 * A small TeX-like tokenizer. It mirrors how TeX splits math-mode source:
 * control words (`\alpha`), control symbols (`\,`, `\{`, `\\`), and single
 * characters. Whitespace in math mode is insignificant and emitted as `space`
 * tokens so callers can drop it; inside `\text{...}` whitespace is meaningful
 * and emitted as `tspace`.
 */

export type TokenKind = 'cmd' | 'char' | 'space' | 'tspace';

export interface Token {
  kind: TokenKind;
  value: string;
  start: number;
  end: number;
  /** True for a control word that runs to the end of the input (may still grow). */
  partial?: boolean;
  /** True when the token sits inside a text-mode group. */
  text?: boolean;
}

const TEXT_COMMANDS = new Set([
  '\\text',
  '\\textrm',
  '\\textit',
  '\\textbf',
  '\\textsf',
  '\\texttt',
  '\\textnormal',
  '\\mbox',
]);

export function isTextCommand(value: string): boolean {
  return TEXT_COMMANDS.has(value);
}

const isLetter = (c: string) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');
const isSpace = (c: string) => c === ' ' || c === '\t' || c === '\n' || c === '\r';

export function tokenize(src: string): Token[] {
  const out: Token[] = [];
  const n = src.length;
  let i = 0;
  // Text-mode tracking: stack of brace depths at which a text group opened.
  let braceDepth = 0;
  const textStack: number[] = [];
  let pendingText = false; // saw a text command, waiting for its `{`

  while (i < n) {
    const c = src[i];
    const inText = textStack.length > 0;

    if (isSpace(c)) {
      let j = i + 1;
      while (j < n && isSpace(src[j])) j++;
      out.push({ kind: inText ? 'tspace' : 'space', value: ' ', start: i, end: j, text: inText || undefined });
      i = j;
      continue;
    }

    if (c === '\\') {
      if (i + 1 >= n) {
        out.push({ kind: 'cmd', value: '\\', start: i, end: n, partial: true, text: inText || undefined });
        i = n;
        continue;
      }
      if (isLetter(src[i + 1])) {
        let j = i + 1;
        while (j < n && isLetter(src[j])) j++;
        const value = src.slice(i, j);
        const tok: Token = { kind: 'cmd', value, start: i, end: j, text: inText || undefined };
        if (j >= n) tok.partial = true;
        out.push(tok);
        if (isTextCommand(value)) pendingText = true;
        i = j;
        // In text mode TeX skips spaces after a control word.
        if (inText) {
          let k = i;
          while (k < n && isSpace(src[k])) k++;
          if (k > i) {
            out.push({ kind: 'space', value: ' ', start: i, end: k, text: true });
            i = k;
          }
        }
        continue;
      }
      out.push({ kind: 'cmd', value: src.slice(i, i + 2), start: i, end: i + 2, text: inText || undefined });
      i += 2;
      continue;
    }

    if (c === '{') {
      braceDepth++;
      if (pendingText) {
        textStack.push(braceDepth);
        pendingText = false;
      }
      out.push({ kind: 'char', value: c, start: i, end: i + 1, text: inText || undefined });
      i++;
      continue;
    }
    if (c === '}') {
      if (textStack.length && textStack[textStack.length - 1] === braceDepth) textStack.pop();
      braceDepth = Math.max(0, braceDepth - 1);
      out.push({ kind: 'char', value: c, start: i, end: i + 1, text: textStack.length > 0 || undefined });
      i++;
      continue;
    }

    // A text command takes a single-character argument when not followed by a brace.
    pendingText = false;
    out.push({ kind: 'char', value: c, start: i, end: i + 1, text: inText || undefined });
    i++;
  }
  return out;
}

/** Spacing commands are pure formatting and ignored when comparing input. */
export const SPACING = new Set([
  '\\,',
  '\\:',
  '\\;',
  '\\!',
  '\\ ',
  '\\>',
  '~',
  '\\quad',
  '\\qquad',
  '\\enspace',
  '\\thinspace',
  '\\medspace',
  '\\thickspace',
  '\\negthinspace',
  '\\negmedspace',
  '\\negthickspace',
]);

/** True when a token carries no meaning for matching purposes. */
export function isIgnorable(t: Token): boolean {
  if (t.kind === 'space') return true;
  if (t.kind === 'tspace') return false;
  if (t.text) return false;
  return SPACING.has(t.value);
}
