import type { Level } from '../generation/types';
import { load, save } from './storage';

export type CaretStyle = 'line' | 'block' | 'underline';

export interface Settings {
  level: Level;
  theme: string;
  mathFont: string;
  caret: CaretStyle;
  smoothCaret: boolean;
  preview: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  level: 0,
  theme: 'monochrome',
  mathFont: 'newcm',
  caret: 'line',
  smoothCaret: true,
  preview: true,
};

export function loadSettings(): Settings {
  const s = load<Partial<Settings>>('settings', {});
  const merged = { ...DEFAULT_SETTINGS, ...s };
  if (![0, 1, 2, 3, 4].includes(merged.level)) merged.level = 0;
  if (!['line', 'block', 'underline'].includes(merged.caret)) merged.caret = 'line';
  return merged;
}

export function saveSettings(s: Settings): void {
  save('settings', s);
  // Mirrored for the pre-render script in index.html.
  save('theme', s.theme);
  save('mathfont', s.mathFont);
}
