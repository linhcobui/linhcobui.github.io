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

**Placing pictures:** in the preview, drag a picture to move it and scroll on it to resize.
The black label under it shows its numbers; click the label to copy them, then paste over
that object's `place:` (or `portrait:` on a phone-shaped window) in `site.ts`.
Photos on plain white work best: with `mono: true` they turn black-and-white and the white
drops into the paper.

The poster never scrolls. If you add text and something gets cut off at the bottom,
lower `programme.show` in `site.ts`, shorten the text, or nudge the `--fs-*` sizes.

## Publish

Pushing to `master` runs `.github/workflows/deploy.yml`, which builds `./out` and
publishes it to the `gh-pages` branch. Check before pushing:

```bash
bun run typecheck && bun run lint && bun run build
```
