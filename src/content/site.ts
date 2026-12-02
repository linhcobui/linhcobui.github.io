// src/content/site.ts
//
// Every word and picture on the poster lives here. Change a value, save, and the
// preview in VS Code updates instantly (with `bun dev` running).
//
// Rich text: a line is a list of pieces. A piece is either plain text or
// `{ text, href }` for a link.

export type Piece = string | { text: string; href: string };
export type Rich = readonly Piece[];

/** Where an object sits in the open space: percentages of that space. */
export type Placement = { x: number; y: number; width: number };

export type PosterObject = {
	/** File in public/objects/, e.g. "/objects/robot.png". */
	src: string;
	/** Describes the picture for screen readers. */
	alt: string;
	/** Landscape screens. */
	place: Placement;
	/** Phones. Falls back to `place`. */
	portrait?: Placement;
	/** Shown in code type next to the cursor when you hover the picture. `\n` starts a new line. */
	caption?: string;
	/** true: turn a colour photo black-and-white and high-contrast in the browser. (The pictures in public/objects/ are already processed.) */
	mono?: boolean;
};

export const site = {
	meta: {
		url: "https://linhcobui.github.io",
		title: "Linh-Co Bui",
		description:
			"MSR student at the Carnegie Mellon Robotics Institute. Robot safety, uncertainty modelling and memory.",
	},

	/** Set everything in lowercase, as on Swiss concert posters. */
	lowercase: true,

	name: "Linh-Co Bui",

	/** First column. Each entry is one line. */
	about: [
		["carnegie mellon university"],
		["the robotics institute"],
		["supervised by ", { text: "prof. andrea bajcsy", href: "https://www.cs.cmu.edu/~abajcsy/" }],
		[
			"at the ",
			{
				text: "interactive and trustworthy robotics lab",
				href: "https://cmu-intentlab.github.io/",
			},
		],
		["master of science in robotics"],
		["robot safety and intelligence"],
		["previously university of adelaide"],
		["home is where the heart is"],
		["which is adelaide, south australia"],
	] satisfies Rich[],

	/**
	 * Second column: dated lines, newest first, one line each.
	 * The poster shows the entries without `poster: false`; the full list page shows all.
	 */
	programme: {
		/** How many lines fit on a phone. */
		show: { portrait: 4 },
		fullListLabel: "see full list",
		fullListTitle: "full list",
		backLabel: "← back",
		entries: [
			{ date: "aug 2026", text: "carnegie mellon university, pittsburgh" },
			{ date: "mar 2026", text: "general sir john monash scholarship, canberra" },
			{ date: "oct 2025", text: "international astronautical congress, sydney" },
			{
				date: "sep 2025",
				text: "b.eng + b.maths & compsci graduation, adelaide",
			},
			{ date: "may 2025", text: "beer run, lisboa/münchen/köln" },
			{ date: "dec 2024", text: "stage at dassault systèmes, paris" },
			{ date: "apr 2024", text: "mit media lab intern, boston/adelaide" },
			{ date: "jul 2023", text: "first time seeing olympic dam", poster: false },
			{ date: "jul 2022", text: "study exchange, maastricht" },
		] as { date: string; text: string; poster?: boolean }[],
	},

	/** Bottom of the third column. */
	links: [
		{ text: "LinkedIn", href: "https://www.linkedin.com/in/linh-co-bui/" },
		{
			text: "Google Scholar",
			href: "https://scholar.google.com/citations?user=v8mCs-sAAAAJ&hl=en&oi=ao",
		},
		{ text: "Substack", href: "https://substack.com/@linhco" },
		{ text: "X", href: "https://x.com/LinhCoBui2" },
	],

	/**
	 * Things placed in the open space. Drop the photo into public/objects/ and
	 * point `src` at it. Photos on a plain white background work best (with
	 * `mono: true` the white disappears into the paper); cut-out PNGs work too.
	 * In the dev preview you can drag an object to move it and scroll on it to
	 * resize; its label shows the numbers to paste back here.
	 */
	objects: [
		{
			src: "/objects/submarine.png",
			alt: "A submarine drone with its wiring showing through a clear hull",
			caption: "autonomous submarine with dassault systèmes",
			place: { x: 0, y: -14.1, width: 70 },
			portrait: { x: -4, y: -1, width: 104 },
		},
		{
			src: "/objects/satellite-rib.png",
			alt: "A machined aluminium rib I designed for a satellite",
			caption: "structural rib design for 6u cubesat for inovor technologies",
			place: { x: 60, y: -56, width: 39 },
			portrait: { x: 18, y: 0, width: 88 },
		},
		{
			src: "/objects/spot.png",
			alt: "Boston Dynamics Spot, the robot I work on, holding a parcel",
			place: { x: -0.8, y: 0.9, width: 20 },
			portrait: { x: -2.6, y: -1.2, width: 38 },
		},
		{
			src: "/objects/events.png",
			alt: "Event-camera output: star clusters seen by a neuromorphic sensor",
			caption:
				"neuromorphic computing for star-tracking with\naustralian institute of machine learning",
			place: { x: 18.3, y: 28.9, width: 40 },
			portrait: { x: 47.2, y: 54.1, width: 36 },
		},
	] satisfies PosterObject[] as PosterObject[],
} as const;
