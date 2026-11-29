import { useLayoutEffect, useRef } from 'react';

interface Props {
  html: string;
  className?: string;
  /** Smallest scale applied before falling back to horizontal scroll. */
  minScale?: number;
  label?: string;
}

/**
 * Renders KaTeX HTML and scales it down to fit its container width. When even
 * the minimum scale overflows, the container scrolls horizontally.
 */
export function MathView({ html, className, minScale = 0.55, label }: Props) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const fit = () => {
      i.style.fontSize = '';
      const avail = o.clientWidth;
      const katexEl = i.querySelector('.katex-display > .katex, .katex') as HTMLElement | null;
      const natural = katexEl ? katexEl.scrollWidth : i.scrollWidth;
      if (natural > avail && avail > 0) {
        const s = Math.max(minScale, (avail - 4) / natural);
        i.style.fontSize = `${s}em`;
        o.classList.toggle('scrolls', s === minScale);
      } else {
        o.classList.remove('scrolls');
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    return () => ro.disconnect();
  }, [html, minScale]);

  return (
    <div ref={outer} className={`math-view ${className ?? ''}`} role={label ? 'group' : undefined} aria-label={label}>
      <div ref={inner} className="math-inner" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
