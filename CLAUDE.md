# linhcobui.github.io

Single-page, non-scrolling poster site (Swiss International Typographic Style, opera / movie-poster homage).
Next.js App Router with `output: "export"`, Tailwind v4, bun, Biome. Deployed to GitHub Pages from `./out`.

- All copy lives in `src/content/site.ts`; colours in `src/content/theme.ts`. Never inline copy in components.
- Desktop: a band of overlapping rib images runs along the bottom (`ribs.ts`, `rib-band.tsx`); ribs overlap so each rib's right-most inner bolt holes sit on the next rib's left-most inner ones. Everything scales in rib-tile widths (`--T`), and text blocks hang off rib uprights (`bar`, `side` in layout.json), so columns stay locked to the ribs at any aspect ratio.
- Desktop layout lives in `src/content/layout.json` (positions in % of the screen), edited by the user in design mode (`src/components/poster/design.tsx`, dev only; it saves through `src/app/api/layout/route.dev.ts`, which only exists under `next dev`). Don't overwrite their layout.json values unless asked. Phone layout is the fixed grid in `poster.module.css` plus `portrait` in site.ts. No animation — the user doesn't want movement. Sizes are viewport units so the page never scrolls; after layout changes, check 1600×1000, 1280×720, 390×844 and 375×667 for overflow.
- Inks (theme.ts): paper, black ink, dark navy #0B2559 for every link (text + underline); a linked person's name stays blue; red #B01313 kept for later, blue #0A3882 for places and people (wrap them in [brackets] in site.ts; `marked.tsx` renders them), orange #FF8800 stored for later. One grotesk (Archivo). Lots of empty space; text flush-left, lowercase.
- `bun dev` for the live preview; `bun run typecheck && bun run lint && bun run build` before pushing.
- Named exports; TypeScript strict, no `any`.
