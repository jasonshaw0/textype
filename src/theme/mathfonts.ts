/** Math typeface registry. Font stacks live in styles/fonts.css, keyed by data-mathfont. */
export const MATH_FONTS = [
  { id: 'newcm', name: 'new computer modern' },
  { id: 'euler', name: 'euler' },
  { id: 'fira', name: 'fira' },
  { id: 'neohellenic', name: 'gfs neohellenic' },
] as const;

export type MathFontId = (typeof MATH_FONTS)[number]['id'];

export function isMathFont(id: string): id is MathFontId {
  return MATH_FONTS.some((f) => f.id === id);
}

export function applyMathFont(id: string): void {
  document.documentElement.dataset.mathfont = isMathFont(id) ? id : 'newcm';
}
