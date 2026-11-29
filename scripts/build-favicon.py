"""
Build public/favicon.svg: the TeX wordmark (T, lowered E, X, spaced as
plain TeX's \\TeX macro: T\\kern-.1667em\\lower.5ex\\hbox{E}\\kern-.125emX)
followed by a typing caret, as outlines from New Computer Modern. The bold
cut (math bold letters) keeps the serifs legible at 16px.

Usage: python scripts/build-favicon.py <path to NewCMMath-Regular.otf> public/favicon.svg
"""

import sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

BG = '#1e1f22'
INK = '#ececee'
CARET = '#8fabd3'


def main():
    src, out = sys.argv[1], sys.argv[2]
    font = TTFont(src)
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    upm = font['head'].unitsPerEm
    ex = font['OS/2'].sxHeight or round(0.431 * upm)
    hmtx = font['hmtx']

    # Mathematical bold capitals: A is U+1D400.
    bold = {ch: cmap[0x1D400 + ord(ch) - ord('A')] for ch in 'TEX'}

    def adv(ch):
        return hmtx[bold[ch]][0]

    # Pen positions per the \TeX macro (y up, font units).
    x_t = 0
    x_e = adv('T') - 0.1667 * upm
    x_x = x_e + adv('E') - 0.125 * upm
    placements = [('T', x_t, 0), ('E', x_e, -0.5 * ex), ('X', x_x, 0)]

    path_pen = SVGPathPen(gs)
    bounds = BoundsPen(gs)
    for ch, dx, dy in placements:
        g = gs[bold[ch]]
        # Flip y for SVG.
        g.draw(TransformPen(path_pen, (1, 0, 0, -1, dx, -dy)))
        g.draw(TransformPen(bounds, (1, 0, 0, -1, dx, -dy)))
    x0, y0, x1, y1 = bounds.bounds

    # Caret: a thin bar after the X, spanning the full height of the wordmark.
    gap = 0.08 * upm
    caret_w = 0.11 * upm
    cx = x1 + gap
    x1 = cx + caret_w

    w, h = x1 - x0, y1 - y0
    size = 32
    pad = 2.6
    scale = (size - 2 * pad) / max(w, h)
    ox = (size - w * scale) / 2 - x0 * scale
    oy = (size - h * scale) / 2 - y0 * scale

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">
  <rect width="{size}" height="{size}" rx="7" fill="{BG}"/>
  <g transform="translate({ox:.3f} {oy:.3f}) scale({scale:.5f})">
    <path fill="{INK}" d="{path_pen.getCommands()}"/>
    <rect x="{cx:.1f}" y="{y0:.1f}" width="{caret_w:.1f}" height="{h:.1f}" rx="{caret_w / 2:.1f}" fill="{CARET}"/>
  </g>
</svg>
'''
    with open(out, 'w', encoding='utf8') as f:
        f.write(svg)
    print(f'{out}: {len(svg)} bytes')


if __name__ == '__main__':
    main()
