"""
Build the web fonts used for the selectable math typefaces.

KaTeX draws variables as ASCII letters in an italic font, while OpenType math
fonts keep their math italics at the Unicode Mathematical Alphanumeric
Symbols codepoints (U+1D434...). For each source font this script writes
three small WOFF files whose cmaps point ASCII/Greek codepoints at the right
glyphs:

    <id>-up.woff      upright: digits, operators, punctuation, upright Greek
    <id>-it.woff      math italic letters (KaTeX's .mathnormal)
    <id>-bf.woff      bold upright letters and digits (KaTeX's .mathbf)
    <id>-lg.woff      display-size big operators (KaTeX's .large-op), taken
                      from the MATH table's vertical variants

Fonts are renamed ("TX ...") as the GUST and OFL licenses ask of modified
versions. Requires fontTools. Sources (from CTAN):

    fonts/newcomputermodern/otf/NewCMMath-Regular.otf   GUST Font License
    fonts/euler-math/Euler-Math.otf                     SIL OFL 1.1
    fonts/firamath/FiraMath-Regular.otf                 SIL OFL 1.1
    fonts/gfsneohellenicmath/GFSNeohellenicMath.otf     SIL OFL 1.1

Usage: python scripts/build-fonts.py <dir with the four .otf files> public/fonts
"""

import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables._c_m_a_p import cmap_format_4

SOURCES = {
    'newcm': ('NewCMMath-Regular.otf', 'TX NewCM'),
    'euler': ('Euler-Math.otf', 'TX Euler'),
    'fira': ('FiraMath-Regular.otf', 'TX Fira'),
    'neohellenic': ('GFSNeohellenicMath.otf', 'TX Neohellenic'),
}


def ranges(*pairs):
    out = []
    for a, b in pairs:
        out.extend(range(a, b + 1))
    return out


# Upright: everything KaTeX_Main would draw, by identity.
UPRIGHT = ranges(
    (0x20, 0x7E), (0xA0, 0xFF), (0x131, 0x131), (0x237, 0x237), (0x2C6, 0x2DD),
    (0x300, 0x36F), (0x391, 0x3A9), (0x3B1, 0x3C9), (0x3D1, 0x3D6), (0x3F0, 0x3F5),
    (0x2010, 0x205F), (0x20D0, 0x20F0), (0x2100, 0x214F), (0x2190, 0x21FF),
    (0x2200, 0x22FF), (0x2300, 0x23FF), (0x25A0, 0x25FF), (0x2660, 0x266F),
    (0x27C0, 0x27FF), (0x2980, 0x29FF), (0x2A00, 0x2AFF),
)

GREEK_LOWER = list(range(0x3B1, 0x3CA))  # α..ω including ς
GREEK_UPPER = [c for c in range(0x391, 0x3AA) if c != 0x3A2]
# Variants in the order the math alphanumeric blocks use after ∂:
# ϵ ϑ ϰ ϕ ϱ ϖ
GREEK_VARIANTS = [0x3F5, 0x3D1, 0x3F0, 0x3D5, 0x3F1, 0x3D6]
HOLES_ITALIC = {ord('h'): 0x210E}


def italic_map():
    m = {}
    for i in range(26):
        m[ord('A') + i] = 0x1D434 + i
        m[ord('a') + i] = 0x1D44E + i
    m.update(HOLES_ITALIC)
    for i, c in enumerate(GREEK_LOWER):
        m[c] = 0x1D6FC + i
    for i, c in enumerate(GREEK_VARIANTS):
        m[c] = 0x1D716 + i
    m[0x131] = 0x1D6A4  # dotless i
    m[0x237] = 0x1D6A5  # dotless j
    return m


def bold_map():
    m = {}
    for i in range(26):
        m[ord('A') + i] = 0x1D400 + i
        m[ord('a') + i] = 0x1D41A + i
    for i in range(10):
        m[ord('0') + i] = 0x1D7CE + i
    upper = list(range(0x391, 0x3AA))  # includes the reserved slot at 0x3A2 (ϴ in the bold block)
    for i, c in enumerate(upper):
        if c != 0x3A2:
            m[c] = 0x1D6A8 + i
    for i, c in enumerate(GREEK_LOWER):
        m[c] = 0x1D6C2 + i
    for i, c in enumerate(GREEK_VARIANTS):
        m[c] = 0x1D6DC + i
    return m


LARGE_OPS = [0x2211, 0x220F, 0x2210, 0x222B, 0x222C, 0x222D, 0x222E, 0x222F, 0x2230,
             0x22C0, 0x22C1, 0x22C2, 0x22C3, 0x2A00, 0x2A01, 0x2A02, 0x2A04, 0x2A06]


INTEGRALS = {0x222B, 0x222C, 0x222D, 0x222E, 0x222F, 0x2230}


def large_op_glyphs(src_path):
    """Map each big operator to the variant closest in height to KaTeX's own
    display-size glyph (about 2.22em for integrals, 1.6em otherwise), so
    KaTeX's limit and script placement still fits."""
    font = TTFont(src_path)
    cmap = font.getBestCmap()
    upm = font['head'].unitsPerEm
    variants = font['MATH'].table.MathVariants
    cov = variants.VertGlyphCoverage.glyphs
    out = {}
    for cp in LARGE_OPS:
        g = cmap.get(cp)
        if g is None or g not in cov:
            continue
        recs = variants.VertGlyphConstruction[cov.index(g)].MathGlyphVariantRecord or []
        if not recs:
            continue
        target = (2.22 if cp in INTEGRALS else 1.6) * upm
        out[cp] = min(recs, key=lambda r: abs(r.AdvanceMeasurement - target)).VariantGlyph
    return out


def build(src_path, family, style, mapping, fallback_identity, out_path):
    font = TTFont(src_path)
    cmap = font.getBestCmap()
    target = {}
    for cp in fallback_identity:
        if cp in cmap:
            target[cp] = cmap[cp]
    for dst, src in mapping.items():
        if isinstance(src, str):
            target[dst] = src  # a glyph name
        elif src in cmap:
            target[dst] = cmap[src]
    glyphs = sorted(set(target.values()))

    opts = subset.Options()
    opts.layout_features = []
    opts.drop_tables += ['MATH', 'GSUB', 'GPOS', 'GDEF', 'BASE', 'JSTF', 'DSIG']
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    opts.notdef_outline = True
    opts.glyph_names = True
    opts.hinting = False
    opts.desubroutinize = True
    s = subset.Subsetter(opts)
    s.populate(glyphs=glyphs)
    s.subset(font)

    # Replace the cmap with our remapped one.
    sub = cmap_format_4(4)
    sub.platformID, sub.platEncID, sub.language = 3, 1, 0
    sub.cmap = {cp: g for cp, g in target.items() if cp <= 0xFFFF}
    uni = cmap_format_4(4)
    uni.platformID, uni.platEncID, uni.language = 0, 3, 0
    uni.cmap = dict(sub.cmap)
    table = newTable('cmap')
    table.tableVersion = 0
    table.tables = [uni, sub]
    font['cmap'] = table

    # Rename (required/requested by the OFL and GUST licenses for modified fonts).
    name = f'{family} {style}'
    ps = name.replace(' ', '-')
    nt = font['name']
    for rec in list(nt.names):
        if rec.nameID in (1, 3, 4, 6, 16, 17):
            nt.removeNames(nameID=rec.nameID)
    nt.setName(name, 1, 3, 1, 0x409)
    nt.setName('Regular', 2, 3, 1, 0x409)
    nt.setName(f'{ps};textype', 3, 3, 1, 0x409)
    nt.setName(name, 4, 3, 1, 0x409)
    nt.setName(ps, 6, 3, 1, 0x409)
    if 'CFF ' in font:
        cff = font['CFF '].cff
        cff.fontNames = [ps]

    # Modest vertical metrics so line boxes match KaTeX's own fonts.
    upm = font['head'].unitsPerEm
    asc, desc = round(upm * 0.75), round(upm * 0.25)
    os2 = font['OS/2']
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = asc, -desc, 0
    os2.usWinAscent, os2.usWinDescent = asc, desc
    os2.fsSelection |= 1 << 7  # USE_TYPO_METRICS
    hhea = font['hhea']
    hhea.ascent, hhea.descent, hhea.lineGap = asc, -desc, 0

    font.flavor = 'woff'
    font.save(out_path)
    return len(glyphs), os.path.getsize(out_path)


def main():
    src_dir, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    letters = ranges((0x20, 0x40), (0x5B, 0x60), (0x7B, 0x7E))  # punctuation/digits kept from upright
    for key, (filename, family) in SOURCES.items():
        src = os.path.join(src_dir, filename)
        jobs = [
            ('up', 'Upright', {}, UPRIGHT),
            ('it', 'Italic', italic_map(), ranges((0x30, 0x39))),
            ('bf', 'Bold', bold_map(), letters),
            ('lg', 'Large', large_op_glyphs(src), []),
        ]
        for suffix, style, mapping, identity in jobs:
            out = os.path.join(out_dir, f'{key}-{suffix}.woff')
            n, size = build(src, family, style, mapping, identity, out)
            print(f'{out}: {n} glyphs, {size // 1024} KB')


if __name__ == '__main__':
    main()
