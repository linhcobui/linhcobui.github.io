# linhcobui.github.io

A one-screen, non-scrolling poster in the Swiss International Typographic Style —
an homage to European opera and old movie bills.
Built the way [aymericfoyer.com](https://github.com/afoyer/af) is: Next.js (App Router),
Tailwind, bun, Biome. Exported as static HTML for GitHub Pages.

## Edit live in VS Code (nothing gets pushed)

1. Open this folder in VS Code. The **Preview poster** task starts `bun dev` on its own
   (allow automatic tasks the first time), or run `bun dev` in a terminal.
2. `Cmd+Shift+P` → **Simple Browser: Show** → `http://localhost:3000`.
3. Drag the preview tab beside your editor. Every save updates it instantly.

## What to edit

| Want to change… | Edit |
|---|---|
| Any words, links, dates | `src/content/site.ts` |
| Pictures in the open space | drop the file in `public/objects/`, list it under `objects` in `site.ts` |
| Colours | `src/content/theme.ts` |
| Type size, grid | the variables at the top of `src/components/poster/poster.module.css` |

**Designing the desktop layout:** with the preview open on a wide window, design mode is on.
Drag any block (text columns, name, links, pictures) to move it, scroll on it to resize, or click it and
use the arrow keys (shift = bigger steps) and + / −. ⌘Z undoes, G shows a 12-column grid, D hides the
handles. Every change saves itself to `src/content/layout.json`; "copy" in the bar copies the whole
layout. The phone layout isn't affected — pictures there use `portrait` in `site.ts`.

The poster never scrolls. If you add text and something gets cut off at the bottom,
lower `programme.show` in `site.ts`, shorten the text, or nudge the `--fs-*` sizes.

## Publish

Pushing to `master` runs `.github/workflows/deploy.yml`, which builds `./out` and
publishes it to the `gh-pages` branch. Check before pushing:

```bash
bun run typecheck && bun run lint && bun run build
```
