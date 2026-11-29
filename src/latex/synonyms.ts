/**
 * Commands that produce the same output (or differ only in inconsequential
 * ways) are mapped to a single canonical spelling.
 */
const ALIASES: Record<string, string> = {
  '\\le': '\\leq',
  '\\ge': '\\geq',
  '\\ne': '\\neq',
  '\\to': '\\rightarrow',
  '\\gets': '\\leftarrow',
  '\\lbrace': '\\{',
  '\\rbrace': '\\}',
  '\\lbrack': '[',
  '\\rbrack': ']',
  '\\vert': '|',
  '\\lvert': '|',
  '\\rvert': '|',
  '\\Vert': '\\|',
  '\\lVert': '\\|',
  '\\rVert': '\\|',
  '\\dfrac': '\\frac',
  '\\tfrac': '\\frac',
  '\\dbinom': '\\binom',
  '\\tbinom': '\\binom',
  '\\ldots': '\\dots',
  '\\land': '\\wedge',
  '\\lor': '\\vee',
  '\\lnot': '\\neg',
  '\\textrm': '\\text',
  '\\lang': '\\langle',
  '\\rang': '\\rangle',
  '\\owns': '\\ni',
  '\\gt': '>',
  '\\lt': '<',
  '\\iff': '\\Longleftrightarrow',
  '\\implies': '\\Longrightarrow',
  '\\impliedby': '\\Longleftarrow',
};

const SPELLINGS = new Map<string, string[]>();
for (const [alias, canon] of Object.entries(ALIASES)) {
  if (!SPELLINGS.has(canon)) SPELLINGS.set(canon, [canon]);
  SPELLINGS.get(canon)!.push(alias);
}

export function canonical(value: string): string {
  return ALIASES[value] ?? value;
}

/** All accepted spellings for a token (canonical first). */
export function spellings(value: string): string[] {
  const c = canonical(value);
  return SPELLINGS.get(c) ?? [c];
}
