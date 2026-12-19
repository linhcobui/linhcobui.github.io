// The rib band along the bottom of the desktop poster, and the grid it sets.
//
// One "tile" is public/objects/satellite-rib-band.png laid on its side. Tiles
// repeat edge to edge, so the band always runs off both sides and the bottom,
// whatever the window's shape. Everything on desktop is measured in tile widths
// (CSS var --T), so text stays locked to the rib's vertical bars at any size.

export const RIB_BAND = {
	src: "/objects/satellite-rib-band.png",
	/** tile height ÷ tile width */
	aspect: 652 / 1508,
	/** how much of a tile shows above the bottom edge, in tile widths */
	visible: 0.274,
	/** where tile 0 starts, from the left of the composition, in tile widths */
	start: 0.0889,
	/**
	 * Distance from one rib to the next, in tile widths. The ribs overlap like a
	 * real assembly: each rib's right-most inner bolt holes (x 1251 px of 1508)
	 * sit on the next rib's left-most inner bolt holes (x 255 px).
	 */
	pitch: (1251 - 255) / 1508,
	/** ribs drawn left and right of rib 0 (enough for ultra-wide screens) */
	from: -4,
	to: 7,
	/**
	 * The four lattice uprights each rib adds to the grid, as [left edge, right edge]
	 * in tile widths, measured from the image. (Its fifth upright is the next rib's first;
	 * its end frames fall under neighbouring uprights.)
	 */
	bars: [
		[0.162, 0.181],
		[0.328, 0.345],
		[0.491, 0.511],
		[0.656, 0.676],
	] as const,
};

export const BARS_PER_TILE = RIB_BAND.bars.length;

/** Edges of bar `n` (0 = first upright of rib 0, counting right), in tile widths from the composition's left. */
export function barEdges(n: number) {
	const k = Math.floor(n / BARS_PER_TILE);
	const i = n - k * BARS_PER_TILE;
	const [l, r] = RIB_BAND.bars[i];
	const o = RIB_BAND.start + k * RIB_BAND.pitch;
	return { l: o + l, r: o + r };
}

/** Every bar index the band draws. */
export const ALL_BARS = Array.from(
	{ length: (RIB_BAND.to - RIB_BAND.from + 1) * BARS_PER_TILE },
	(_, i) => RIB_BAND.from * BARS_PER_TILE + i,
);

/**
 * Invisible horizontal snap lines, spaced like the rib's bolt holes: the holes sit in
 * rows at 196, 339 and 479 px of a 1508 px tile, i.e. every 141.5 px; the lines
 * come twice as often (every 70.75 px), so every other line is a row of holes. Line 0 runs
 * through the middle row; negative lines go up the page. In tile widths, from the
 * top of the rib band.
 */
export const ROWS = { base: 339 / 1508, step: (479 - 196) / 4 / 1508 };
export const rowOffset = (row: number) => ROWS.base + row * ROWS.step;
/** Every snap line from high on the page down to the band's middle row. */
export const ALL_ROWS = Array.from({ length: 60 }, (_, i) => i - 59);

/**
 * Screen geometry in px, matching the CSS on .poster (keep the two in step):
 *   T = min(68vw, 108.78dvh)   tile width
 *   W = T / 0.68               composition width (a 1440×900 screen, scaled)
 *   H = T × 0.9193             composition height
 * The composition is centred and sits on the bottom edge.
 */
export function geometry(vw: number, vh: number) {
	const T = Math.min(0.68 * vw, 1.0878 * vh);
	const W = T / 0.68;
	const H = T * 0.9193;
	// top of the rib band
	const bandTop = vh - RIB_BAND.visible * T;
	return { T, W, H, cx: (vw - W) / 2, cy: vh - H, bandTop };
}
