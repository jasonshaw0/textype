/** Theme registry. Palettes live in styles/themes.css, keyed by data-theme. */
export const THEMES = [
  { id: 'monochrome', name: 'monochrome' },
  { id: 'paper', name: 'paper' },
  { id: 'graphite', name: 'graphite' },
  { id: 'nord', name: 'nord' },
  { id: 'gruvbox', name: 'gruvbox' },
  { id: 'catppuccin', name: 'catppuccin' },
  { id: 'dracula', name: 'dracula' },
  { id: 'solarized', name: 'solarized' },
  { id: 'terminal', name: 'terminal' },
  { id: 'midnight', name: 'midnight' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

export function isTheme(id: string): id is ThemeId {
  return THEMES.some((t) => t.id === id);
}

export function applyTheme(id: string): void {
  const theme = isTheme(id) ? id : 'monochrome';
  document.documentElement.dataset.theme = theme;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && bg) meta.setAttribute('content', bg);
}
