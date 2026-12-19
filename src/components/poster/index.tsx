import { statSync } from "node:fs";
import { join } from "node:path";
import layout from "@/content/layout.json";
import { type Rich, site } from "@/content/site";
import { type Layout, LayoutProvider, Movable, ObjectLayer } from "./design";
import { Marked } from "./marked";
import s from "./poster.module.css";
import { RibBand } from "./rib-band";
import { RIB_BAND } from "./ribs";
import { StageObject } from "./stage-object";

export function RichText({ pieces }: { pieces: Rich }) {
	// pieces are a fixed sequence, so their position is a stable key
	const render = (piece: Rich[number], key: string) => {
		if (typeof piece === "string") return <Marked key={key} text={piece} />;
		return piece.href ? (
			<a key={key} href={piece.href} className={s.link}>
				<Marked text={piece.text} />
			</a>
		) : (
			<span key={key}>
				<Marked text={piece.text} />
			</span>
		);
	};
	// everything from the first quiet piece on shares one mask, so the fade runs smoothly
	// through the letters (across line breaks too) rather than word by word
	const first = pieces.findIndex((p) => typeof p !== "string" && p.quiet);
	if (first < 0) return pieces.map((p, i) => render(p, `${i}`));
	return [
		...pieces.slice(0, first).map((p, i) => render(p, `${i}`)),
		<span key="quiet" className={s.quiet}>
			{pieces.slice(first).map((p, i) => render(p, `${first + i}`))}
		</span>,
	];
}

/** Add the file's modified time to its URL so a replaced picture never shows stale from cache. */
function versioned(src: string) {
	try {
		const t = statSync(join(process.cwd(), "public", src)).mtimeMs;
		return `${src}?v=${Math.round(t)}`;
	} catch {
		return src;
	}
}

/** "/objects/satellite-rib.png" → "satellite-rib", its key in layout.json. */
const objectId = (src: string) => src.replace(/^.*\//, "").replace(/\.[^.]+$/, "");

const ribCaption = site.objects.find((o) => o.src.includes("satellite-rib"))?.caption;

/** Where the updates' fade starts and ends, counted in lines from the top of the list. */
function fadeLines() {
	const dates = site.programme.entries.map((e) => e.date);
	const a = dates.indexOf(site.programme.fade.from);
	const b = dates.indexOf(site.programme.fade.to);
	return a < 0 || b <= a ? null : { a, b };
}

export function Poster() {
	const { programme } = site;

	return (
		<LayoutProvider initial={layout as Layout}>
			<main className={s.poster} data-lowercase={site.lowercase || undefined}>
				<div className={s.stage}>
					<RibBand caption={ribCaption} src={versioned(RIB_BAND.src)} />
					<ObjectLayer
						objects={site.objects.map((o) => ({
							id: objectId(o.src),
							desktop: o.desktop !== false,
							node: <StageObject object={{ ...o, src: versioned(o.src) }} />,
						}))}
					/>
				</div>

				<Movable kind="text" id="about">
					<section className={s.about}>
						{site.about.map((para) => (
							<p key={JSON.stringify(para)}>
								<RichText pieces={para} />
							</p>
						))}
					</section>
				</Movable>

				<Movable kind="text" id="programme">
					<section className={s.programme}>
						<ol
							className={fadeLines() ? s.fadeList : undefined}
							style={
								{
									"--fa": fadeLines()?.a ?? 0,
									"--fb": fadeLines()?.b ?? 0,
								} as React.CSSProperties
							}
						>
							{programme.entries.map((e) => (
								<li key={`${e.date}-${e.text}`}>
									<span className={s.date}>{e.date}</span> <Marked text={e.text} />
								</li>
							))}
						</ol>
					</section>
				</Movable>

				<section className={s.credit}>
					<Movable kind="text" id="name">
						<h1 className={s.name}>{site.name}</h1>
					</Movable>
					<Movable kind="text" id="links">
						<ul className={s.links}>
							{site.links.map((l) => (
								<li key={l.href}>
									<a href={l.href} className={s.link}>
										{l.text}
									</a>
								</li>
							))}
						</ul>
					</Movable>
					<Movable kind="text" id="pages">
						<ul className={s.pages}>
							{site.pages.map((pg) => (
								<li key={pg.slug}>
									<a href={`/${pg.slug}/`} className={s.link}>
										{pg.label}
									</a>
								</li>
							))}
						</ul>
					</Movable>
				</section>
			</main>
		</LayoutProvider>
	);
}
