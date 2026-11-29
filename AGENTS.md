# Agent instructions

textype is a client-only React + TypeScript + Vite + KaTeX app: a Monkeytype-style LaTeX typing trainer. See README.md for the layout.

## Keep the repo current

- After every meaningful change: run `npm test` and `npm run build`; both must pass.
- Then commit with a clear message and push to `origin main` (public repo `jasonshaw0/textype`). Don't leave work uncommitted or unpushed at the end of a session.
- Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`. Check the run with `gh run list --limit 1`.
- Update README.md when shortcuts, features or commands change. Keep it short.

## Conventions

- Difficulty is decided by `classify()` in `src/generation/difficulty.ts`, not by an item's nominal level. If you change the score or `BANDS`, re-run the tests; they assert every generated expression lands on its requested level and that levels scale monotonically.
- New curated items (`src/generation/curated/*.ts`) must be genuine, correct mathematics, render in KaTeX, and follow the style rules there: `String.raw`, brace multi-token scripts, `\,` before differentials, `@x` placeholders only for safely renamable variables, with a `vars` entry.
- New templates (`src/generation/templates/*.ts`) must return a `check()` that verifies the claim (exact rational arithmetic via `Q`/`Poly`, or numerics via `near`/`integrate`).
- The matcher (`src/latex/pattern.ts`) defines which spellings count as equivalent. Add equivalences there or in `synonyms.ts`, with a test in `pattern.test.ts`.
- Themes: add a palette block to `src/styles/themes.css` and an entry in `src/theme/themes.ts`. Define every variable.
- No backend, accounts or network calls at runtime. Persist only through `src/stats/storage.ts`.
- Keep the UI minimal: no new settings unless they clearly earn their place.
