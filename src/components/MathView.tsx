import { useLayoutEffect, useRef } from 'react';

interface Props {
  html: string;
  /**
   * Optional line-breakable renderings of the same math, most preferred
   * first. Used instead of `html` when one line would need a scale below
   * `wrapBelow` and wrapping gives clearly larger text.
   */
  wrapHtml?: string[];
  wrapBelow?: number;
  className?: string;
  /** Smallest scale applied before falling back to horizontal scroll. */
  minScale?: number;
  label?: string;
}

/** Largest scale used for wrapped math. */
const WRAP_MAX = 0.8;

/**
 * Renders KaTeX HTML and scales it down to fit its container width. With
 * `wrapHtml`, very long math breaks across lines instead of shrinking. When
 * even the minimum scale overflows, the container scrolls horizontally.
 */
export function MathView({ html, wrapHtml, wrapBelow = 0.62, className, minScale = 0.55, label }: Props) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    let shown = '';
    const show = (h: string) => {
      if (shown !== h) i.innerHTML = h;
      shown = h;
    };
    const fit = () => {
      show(html);
      i.style.fontSize = '';
      o.classList.remove('wrapped');
      const avail = o.clientWidth;
      if (avail <= 0) return;
      const katexEl = i.querySelector('.katex-display > .katex, .katex') as HTMLElement | null;
      const natural = katexEl ? katexEl.scrollWidth : i.scrollWidth;
      let s = natural > avail ? (avail - 4) / natural : 1;
      if (wrapHtml?.length && s < wrapBelow) {
        // Each candidate must give clearly larger text than the one before.
        let best = html;
        for (const h of wrapHtml) {
          show(h);
          // Lines break between chunks; only the widest chunk must fit.
          let widest = 0;
          i.querySelectorAll<HTMLElement>('.katex-html > .katex-base').forEach((b) => {
            widest = Math.max(widest, b.getBoundingClientRect().width);
          });
          const sw = Math.min(WRAP_MAX, widest > 0 ? (avail - 4) / widest : 1);
          if (sw > s * 1.15) {
            s = sw;
            best = h;
          }
        }
        show(best);
        o.classList.toggle('wrapped', best !== html);
      }
      s = Math.max(minScale, s);
      if (s < 1) i.style.fontSize = `${s}em`;
      o.classList.toggle('scrolls', s === minScale);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    // Widths change when web fonts finish loading or the math font is switched.
    const fonts = document.fonts;
    fonts?.addEventListener('loadingdone', fit);
    const mo = new MutationObserver(fit);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mathfont'] });
    let live = true;
    fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
      ro.disconnect();
      mo.disconnect();
      fonts?.removeEventListener('loadingdone', fit);
    };
  }, [html, wrapHtml, wrapBelow, minScale]);

  return (
    <div ref={outer} className={`math-view ${className ?? ''}`} role={label ? 'group' : undefined} aria-label={label}>
      <div ref={inner} className="math-inner" />
    </div>
  );
}
