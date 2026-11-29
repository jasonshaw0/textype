/** Difficulty levels, ordered. Index is used as the numeric level. */
export const LEVELS = ['easy', 'medium', 'hard', 'expert', 'extreme'] as const;
export type LevelName = (typeof LEVELS)[number];
export type Level = 0 | 1 | 2 | 3 | 4;

/**
 * A hand-written mathematical expression.
 *
 * `latex` may contain bound-variable placeholders of the form `@x` (an `@`
 * followed by one ASCII letter). Each placeholder is replaced consistently
 * by one candidate from `vars[letter]` (or a default pool) when the item is
 * instantiated. Only use placeholders for variables whose renaming preserves
 * meaning (bound/dummy variables, free variables of a definition).
 */
export interface CuratedItem {
  id: string;
  latex: string;
  /** Intended difficulty. The classifier has the final say. */
  level: Level;
  vars?: Record<string, string[]>;
}

/** A fully instantiated expression ready to be typed. */
export interface Expression {
  /** Stable identifier of the source (curated item or template). */
  sourceId: string;
  latex: string;
  level: Level;
  /** Difficulty score from the classifier. */
  score: number;
  /** Commands used, e.g. ['\\frac', '\\int']. */
  commands: string[];
}
