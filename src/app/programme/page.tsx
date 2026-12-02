import type { Metadata } from "next";
import s from "@/components/poster/poster.module.css";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `${site.programme.fullListTitle} · ${site.meta.title}` };

export default function FullList() {
	const { programme } = site;
	return (
		<main className={s.listPage}>
			<h1 className={s.name}>{site.name}</h1>
			<ol>
				{programme.entries.map((e) => (
					<li key={`${e.date}-${e.text}`}>
						<span className={s.date}>{e.date}</span> {e.text}
					</li>
				))}
			</ol>
			<a href="/" className={s.link}>
				{programme.backLabel}
			</a>
		</main>
	);
}
