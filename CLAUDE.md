# linhcobui.github.io

Single-page, non-scrolling poster site (Swiss International Typographic Style, opera / movie-poster homage).
Next.js App Router with `output: "export"`, Tailwind v4, bun, Biome. Deployed to GitHub Pages from `./out`.

- All copy lives in `src/content/site.ts`; colours in `src/content/theme.ts`. Never inline copy in components.
- Layout is `src/components/poster/` (CSS module; `stage-object.tsx` places pictures from `public/objects/`, draggable in dev only). No animation — the user doesn't want movement. Sizes are viewport units so the page never scrolls; after layout changes, check 1600×1000, 1280×720, 390×844 and 375×667 for overflow.
- Keep to paper + black ink (red only for link hover) and one grotesk (Archivo). Lots of empty space; text flush-left, lowercase.
- `bun dev` for the live preview; `bun run typecheck && bun run lint && bun run build` before pushing.
- Named exports; TypeScript strict, no `any`.
