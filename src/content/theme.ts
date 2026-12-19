// src/content/theme.ts
//
// Poster inks. Each key becomes a CSS variable (`paper` → `--paper`) and a
// Tailwind colour (`bg-paper`, `text-ink`…).

export const colors = {
	/** The paper stock. */
	paper: "#ecebe7",
	/** Black ink. */
	ink: "#111111",
	/** Links: a dark navy. */
	link: "#0B2559",
	/** Red — kept for later (and design-mode guides in the preview). */
	red: "#B01313",
	/** Highlights: places in the updates and people's names. Mark them with [brackets] in site.ts. */
	blue: "#0A3882",
	/** Not used yet — kept for later. */
	orange: "#FF8800",
	/** Secondary text. */
	muted: "#6b6964",
} as const;

export const themeStyle = Object.fromEntries(
	Object.entries(colors).map(([key, value]) => [`--${key}`, value]),
);
