// src/content/site.ts
//
// Every word and picture on the poster lives here. Change a value, save, and the
// preview in VS Code updates instantly (with `bun dev` running).
//
// Rich text: a line is a list of pieces. A piece is either plain text or
// `{ text, href }` for a link.
//
// Highlights: put [square brackets] around words to set them in blue (places,
// people's names). Works in any text, including inside a link's `text`.

/**
 * `quiet`: from the first quiet piece to the end of the paragraph, the text fades out along
 * the line and stays faint until the cursor is over the paragraph (devices with a cursor only).
 */
export type Piece = string | { text: string; href?: string; quiet?: "fade" | "hide" };
export type Rich = readonly Piece[];
export type Paragraph = Rich;

/** Where an object sits on a phone: percentages of the open space above the text. */
export type Placement = { x: number; y: number; width: number };

export type PosterObject = {
	/** File in public/objects/, e.g. "/objects/robot.png". */
	src: string;
	/** Describes the picture for screen readers. */
	alt: string;
	/** Phones. (Desktop positions live in layout.json, set with design mode.) */
	portrait: Placement;
	/** false: phones only (on desktop the rib band takes its place). */
	desktop?: boolean;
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
			"Linh-Co Bui is a Master of Science in Robotics student at Carnegie Mellon University and a General Sir John Monash Scholar, researching robot safety and intelligence with Prof. Andrea Bajcsy at the Interactive and Trustworthy Robotics Lab.",
	},

	/** Set everything in lowercase, as on Swiss concert posters. */
	lowercase: true,

	name: "Linh-Co Bui",

	/**
	 * The bio. Each entry is a paragraph; on desktop it fills its column edge to edge.
	 * Give a piece `quiet: "fade"` or `quiet: "hide"` to keep it out of sight until hovered.
	 */
	about: [
		[
			"i am a master of science in robotics student at ",
			{ text: "carnegie mellon university", href: "https://www.ri.cmu.edu/" },
			" and a ",
			{ text: "general sir john monash scholar", href: "https://www.johnmonash.com/" },
			".",
		],
		[
			"i am advised by ",
			{ text: "[prof. andrea bajcsy]", href: "https://www.cs.cmu.edu/~abajcsy/" },
			" at the ",
			{
				text: "interactive and trustworthy robotics lab",
				href: "https://cmu-intentlab.github.io/",
			},
			", where i focus my research on robot safety and intelligence.",
		],
		[
			"previously i have had the pleasure of collaborating with ",
			{ text: "[dr south]", href: "https://www.alphaxiv.org/@tobin-south" },
			", ",
			{ text: "[prof. dayoub]", href: "https://www.alphaxiv.org/@feras-dayoub", quiet: "fade" },
			{ text: ", ", quiet: "hide" },
			{ text: "[prof. chin]", href: "https://www.alphaxiv.org/@tat-jun-chin", quiet: "hide" },
			{ text: ", ", quiet: "hide" },
			{
				text: "[prof. robertson]",
				href: "https://scholar.google.com/citations?user=kxCnpPEAAAAJ&hl=en",
				quiet: "hide",
			},
			{ text: " and ", quiet: "hide" },
			{ text: "[dr latif]", href: "https://www.alphaxiv.org/@yasir-latif", quiet: "hide" },
			{ text: ".", quiet: "hide" },
		],
		["home is where the heart is; adelaide, south australia."],
	] satisfies Paragraph[],

	/**
	 * Second column: dated lines, newest first, one line each. On devices with a cursor the
	 * list fades smoothly from the top of the `fade.from` line (full strength) to the top of the
	 * `fade.to` line (invisible), and everything
	 * after stays invisible, until the cursor is over the list.
	 */
	programme: {
		fade: { from: "2025 may", to: "2023 jul" },
		entries: [
			{ date: "2026 aug", text: "carnegie mellon university, [pittsburgh]" },
			{ date: "2026 jun", text: "tech-nomading, [brisbane]/[hanoi]" },
			{ date: "2026 mar", text: "general sir john monash scholarship, [canberra]" },
			{ date: "2025 oct", text: "international astronautical congress, [sydney]" },
			{
				date: "2025 sep",
				text: "b.eng + b.maths & compsci graduation, [adelaide]",
			},
			{ date: "2025 may", text: "beer run, [lisboa]/[münchen]/[köln]/[stockholm]" },
			{ date: "2024 dec", text: "stage at dassault systèmes, [paris]" },
			{ date: "2024 apr", text: "mit media lab intern, [boston]/[adelaide]" },
			{ date: "2023 dec", text: "first time seeing a dairy farm, [orini]/[auckland]" },
			{ date: "2023 jul", text: "first time seeing a copper mine, [roxby downs]" },
			{ date: "2022 jul", text: "study exchange, [maastricht]" },
			{ date: "2020 jun", text: "started b.eng + b.sci in physics, [adelaide]" },
		] as { date: string; text: string }[],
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
		{ text: "email", href: "mailto:lbui@andrew.cmu.edu" },
	],

	/**
	 * Links to the site's own pages, each with its own box on the poster.
	 * `slug` is the address (linhcobui.github.io/<slug>/). Write each page's text in
	 * `body`, one paragraph per entry (rich text, like the bio); an empty page shows `pageEmpty`.
	 */
	pages: [
		{
			slug: "cv",
			label: "curriculum vitae",
			title: "curriculum vitae",
			body: [
				[
					"wip, just email me at ",
					{ text: "lbui@andrew.cmu.edu", href: "mailto:lbui@andrew.cmu.edu" },
				],
			],
		},
		{ slug: "writing", label: "writing", title: "writing", body: [["wip"]] },
		{ slug: "research", label: "research", title: "research", body: [["wip"]] },
		{
			slug: "in-person",
			label: "a face to the name",
			title: "a face to the name",
			body: [["wip"]],
			/**
			 * A 4 × 4 grid of pictures, all the same shape. Put files in public/faces/ and set
			 * `src`; leave it out for a grey placeholder. `caption` shows over the picture on hover.
			 */
			grid: {
				/** false: the live site shows `body` ("wip"); the grid only shows in the dev preview */
				live: false,
				/** width / height of every cell */
				aspect: 3 / 2,
				items: Array.from({ length: 16 }, (_, i) => ({
					src: undefined as string | undefined,
					caption: `placeholder ${i + 1}`,
				})),
			},
		},
	] as {
		slug: string;
		label: string;
		title: string;
		body: Rich[];
		grid?: { live: boolean; aspect: number; items: { src?: string; caption: string }[] };
	}[],
	pageEmpty: "in progress.",
	pageBack: "← back",

	/**
	 * Pictures on the poster. Put the file in public/objects/ and point `src` at it.
	 * Desktop placement is in src/content/layout.json (drag it in design mode);
	 * a new picture shows up in the top-left until you place it.
	 */
	objects: [
		{
			src: "/objects/satellite-rib.png",
			alt: "A machined aluminium rib I designed for a satellite",
			desktop: false,
			portrait: { x: 18, y: 0, width: 88 },
		},
	] satisfies PosterObject[] as PosterObject[],
} as const;
