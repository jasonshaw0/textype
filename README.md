# textype

A minimalist LaTeX typing trainer. You see a rendered expression; you type its LaTeX source. Pick a difficulty and start typing.

- Five difficulties, from `\frac{1}{2}` to Maxwell's equations
- ~380 curated formulas plus verified, procedurally generated ones (matrix products, integrals, series, row reductions…)
- Equivalent spellings are accepted: `x^2` / `x^{2}`, `\frac12`, `\le` / `\leq`, either script order, optional `\left`/`\right` and spacing
- Restrained syntax highlighting and a live preview of your input
- CPM and accuracy, personal bests, most-mistyped commands
- A help panel (the `?` icon) with a short demo, a LaTeX cheat sheet and links for beginners
- Ten themes and four math typefaces (New Computer Modern, Euler, Fira, GFS Neohellenic), zen mode, everything stored locally
- Arrow keys, Home/End and the mouse move the caret, so mistakes can be fixed in place

## Shortcuts

| key | action |
| --- | --- |
| `tab` | next expression |
| `esc` | restart expression |
| `ctrl+h` | reveal the source (counts as assisted) |
| `ctrl+y` | copy the last completed expression's LaTeX |
| `ctrl+shift+↑/↓` | harder / easier |
| `ctrl+i` | statistics |
| `ctrl+shift+f` | zen mode |

## Development

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # vitest
npm run build    # static site in dist/
```

Append `?seed=anything` to the URL for a deterministic expression sequence.

## Layout

```
src/latex/        tokenizer, structural parser, equivalence-aware matcher, KaTeX helpers
src/generation/   curated corpus, verified templates, difficulty classifier, generator
src/typing/       per-expression typing session (accuracy, timing, mistakes)
src/stats/        local persistence of settings and statistics
src/theme/        theme registry (palettes in src/styles/themes.css)
src/components/   React UI
```

Inspired by [TypeLatex](https://www.typelatex.com/). MIT licensed.
