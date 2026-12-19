import type { CSSProperties } from "react";
import s from "@/components/poster/poster.module.css";
import { site } from "@/content/site";

/** One screen: name in the corner, a 4 × 4 grid of equal pictures with paper gaps between. */
export function FaceGrid({
	title,
	grid,
}: {
	title: string;
	grid: { live: boolean; aspect: number; items: { src?: string; caption: string }[] };
}) {
	return (
		<main className={s.facePage} style={{ "--cell": grid.aspect } as CSSProperties}>
			<header className={s.faceHead}>
				<a href="/" className={s.home}>
					{site.name}
				</a>
				<span>{title}</span>
			</header>
			<ul className={s.faceGrid}>
				{grid.items.map((item) => (
					// tabIndex so a tap (or keyboard focus) shows the caption too
					// biome-ignore lint/a11y/noNoninteractiveTabindex: lets touch and keyboard reveal the caption
					<li key={item.caption} className={s.faceCell} tabIndex={0}>
						{item.src ? (
							// biome-ignore lint/performance/noImgElement: static export, plain img is right here
							<img src={item.src} alt={item.caption} />
						) : (
							<div className={s.facePlaceholder} />
						)}
						<span className={s.faceCaption}>{item.caption}</span>
					</li>
				))}
			</ul>
		</main>
	);
}
