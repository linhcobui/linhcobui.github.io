import { statSync } from "node:fs";
import { join } from "node:path";
import { type Rich, site } from "@/content/site";
import s from "./poster.module.css";
import { StageObject } from "./stage-object";

function RichText({ pieces }: { pieces: Rich }) {
	return pieces.map((piece) =>
		typeof piece === "string" ? (
			piece
		) : (
			<a key={piece.href} href={piece.href} className={s.link}>
				{piece.text}
			</a>
		),
	);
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

export function Poster() {
	const { programme } = site;

	return (
		<main className={s.poster} data-lowercase={site.lowercase || undefined}>
			<div className={s.stage}>
				{site.objects.map((o) => (
					<StageObject key={o.src} object={{ ...o, src: versioned(o.src) }} />
				))}
			</div>

			<section className={s.about}>
				{site.about.map((line) => (
					<p key={JSON.stringify(line)}>
						<RichText pieces={line} />
					</p>
				))}
			</section>

			<section className={s.programme}>
				<ol>
					{programme.entries
						.filter((e) => e.poster !== false)
						.map((e, i) => (
							<li
								key={`${e.date}-${e.text}`}
								data-hide-portrait={i >= programme.show.portrait || undefined}
							>
								<span className={s.date}>{e.date}</span> {e.text}
							</li>
						))}
				</ol>
				<a href="/programme/" className={`${s.link} ${s.fullList}`}>
					{programme.fullListLabel}
				</a>
			</section>

			<section className={s.credit}>
				<h1 className={s.name}>{site.name}</h1>
				<ul className={s.links}>
					{site.links.map((l) => (
						<li key={l.href}>
							<a href={l.href} className={s.link}>
								{l.text}
							</a>
						</li>
					))}
				</ul>
			</section>
		</main>
	);
}
