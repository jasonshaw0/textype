/** Persistent practice statistics. */
import type { Level } from '../generation/types';
import { load, save, remove } from './storage';
import type { SeenEntry } from '../generation/generator';

export interface ResultRecord {
  at: number;
  level: Level;
  latex: string;
  cpm: number;
  accuracy: number;
  ms: number;
  assisted: boolean;
}

export interface LevelStats {
  completed: number;
  assisted: number;
  bestCpm: number;
  bestAccuracy: number;
  bestAt: number | null;
  bestLatex: string | null;
  sumCpm: number;
}

export interface StatsData {
  version: 1;
  history: ResultRecord[];
  completed: number;
  assisted: number;
  skipped: number;
  ms: number;
  keystrokes: number;
  correctKeystrokes: number;
  levels: LevelStats[];
  mistakes: Record<string, number>;
  seen: SeenEntry[];
}

const KEY = 'stats';
const HISTORY_MAX = 300;
const SEEN_MAX = 300;

const emptyLevel = (): LevelStats => ({
  completed: 0,
  assisted: 0,
  bestCpm: 0,
  bestAccuracy: 0,
  bestAt: null,
  bestLatex: null,
  sumCpm: 0,
});

export function emptyStats(): StatsData {
  return {
    version: 1,
    history: [],
    completed: 0,
    assisted: 0,
    skipped: 0,
    ms: 0,
    keystrokes: 0,
    correctKeystrokes: 0,
    levels: [0, 1, 2, 3, 4].map(emptyLevel),
    mistakes: {},
    seen: [],
  };
}

export function loadStats(): StatsData {
  const s = load<StatsData | null>(KEY, null);
  if (!s || s.version !== 1 || !Array.isArray(s.levels) || s.levels.length !== 5) return emptyStats();
  return { ...emptyStats(), ...s };
}

export function saveStats(s: StatsData): void {
  save(KEY, s);
}

export function resetStats(): StatsData {
  remove(KEY);
  return emptyStats();
}

export interface Attempt {
  level: Level;
  latex: string;
  cpm: number;
  accuracy: number;
  ms: number;
  keystrokes: number;
  correctKeystrokes: number;
  assisted: boolean;
  mistakes: Record<string, number>;
}

/** Returns updated stats and whether this attempt set a personal best. */
export function recordCompletion(s: StatsData, a: Attempt): { stats: StatsData; best: boolean } {
  const levels = s.levels.map((l) => ({ ...l }));
  const lv = levels[a.level];
  lv.completed++;
  let best = false;
  if (a.assisted) lv.assisted++;
  else {
    lv.sumCpm += a.cpm;
    if (a.cpm > lv.bestCpm) {
      best = lv.bestCpm > 0;
      lv.bestCpm = a.cpm;
      lv.bestAccuracy = a.accuracy;
      lv.bestAt = Date.now();
      lv.bestLatex = a.latex;
    }
  }
  const mistakes = { ...s.mistakes };
  for (const [k, n] of Object.entries(a.mistakes)) mistakes[k] = (mistakes[k] ?? 0) + n;
  const record: ResultRecord = {
    at: Date.now(),
    level: a.level,
    latex: a.latex,
    cpm: Math.round(a.cpm),
    accuracy: Math.round(a.accuracy * 1000) / 1000,
    ms: Math.round(a.ms),
    assisted: a.assisted,
  };
  return {
    best,
    stats: {
      ...s,
      levels,
      mistakes,
      completed: s.completed + 1,
      assisted: s.assisted + (a.assisted ? 1 : 0),
      ms: s.ms + a.ms,
      keystrokes: s.keystrokes + a.keystrokes,
      correctKeystrokes: s.correctKeystrokes + a.correctKeystrokes,
      history: [...s.history, record].slice(-HISTORY_MAX),
    },
  };
}

/** Time spent on an expression that was skipped still counts as practice. */
export function recordSkip(s: StatsData, ms: number, mistakes: Record<string, number>): StatsData {
  const m = { ...s.mistakes };
  for (const [k, n] of Object.entries(mistakes)) m[k] = (m[k] ?? 0) + n;
  return { ...s, skipped: s.skipped + 1, ms: s.ms + ms, mistakes: m };
}

export function withSeen(s: StatsData, seen: SeenEntry[]): StatsData {
  return { ...s, seen: seen.slice(-SEEN_MAX) };
}

export function topMistakes(s: StatsData, n = 10): [string, number][] {
  return Object.entries(s.mistakes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}
