// src/content/theme.ts
//
// Poster inks. Each key becomes a CSS variable (`paper` → `--paper`) and a
// Tailwind colour (`bg-paper`, `text-ink`…).

export const colors = {
	/** The paper stock. */
	paper: "#ecebe7",
	/** Black ink. */
	ink: "#111111",
	/** Spot colour, used only for link hover. */
	red: "#e3241b",
	/** Secondary text. */
	muted: "#6b6964",
} as const;

export const themeStyle = Object.fromEntries(
	Object.entries(colors).map(([key, value]) => [`--${key}`, value]),
);
