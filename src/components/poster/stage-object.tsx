"use client";

import { useRef, useState } from "react";
import type { PosterObject } from "@/content/site";
import s from "./poster.module.css";

/**
 * One picture. On desktop its position comes from the <Movable> around it;
 * on phones it places itself with `portrait`. Hovering the printed part shows
 * its caption next to the cursor (a tap does the same on phones).
 */
export function StageObject({ object }: { object: PosterObject }) {
	const img = useRef<HTMLImageElement>(null);
	const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
	const alpha = useRef<{ data: Uint8ClampedArray; w: number; h: number } | null>(null);

	/** Read the picture's alpha once, so the caption only shows over the object itself. */
	const loadAlpha = () => {
		const el = img.current;
		if (!el || alpha.current || !el.naturalWidth) return;
		const w = Math.min(400, el.naturalWidth);
		const h = Math.round((el.naturalHeight * w) / el.naturalWidth);
		const c = document.createElement("canvas");
		c.width = w;
		c.height = h;
		const ctx = c.getContext("2d");
		if (!ctx) return;
		ctx.drawImage(el, 0, 0, w, h);
		alpha.current = { data: ctx.getImageData(0, 0, w, h).data, w, h };
	};

	const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
		if (!object.caption || e.pointerType === "touch" || e.buttons) return;
		loadAlpha();
		const a = alpha.current;
		const r = e.currentTarget.getBoundingClientRect();
		let solid = true;
		if (a) {
			// solid if any opaque pixel is near the cursor (the prints are speckled)
			const px = Math.floor(((e.clientX - r.left) / r.width) * a.w);
			const py = Math.floor(((e.clientY - r.top) / r.height) * a.h);
			solid = false;
			for (let dy = -4; dy <= 4 && !solid; dy++) {
				for (let dx = -4; dx <= 4 && !solid; dx++) {
					const x = px + dx;
					const y = py + dy;
					if (x >= 0 && y >= 0 && x < a.w && y < a.h && a.data[(y * a.w + x) * 4 + 3] > 40)
						solid = true;
				}
			}
		}
		setHover(solid ? { x: e.clientX, y: e.clientY } : null);
	};

	const style = {
		"--px": `${object.portrait.x}%`,
		"--py": `${object.portrait.y}%`,
		"--pw": `${object.portrait.width}%`,
	} as React.CSSProperties;

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: hover/tap caption only; the alt text carries the meaning
		// biome-ignore lint/a11y/useKeyWithClickEvents: same as above
		<div
			className={s.object}
			style={style}
			onPointerMove={onPointerMove}
			onPointerLeave={() => setHover(null)}
			onClick={(e) => {
				if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType === "touch")
					setHover((h) => (h ? null : { x: e.clientX, y: e.clientY }));
			}}
		>
			{/* biome-ignore lint/performance/noImgElement: static export, plain img is right here */}
			<img
				ref={img}
				src={object.src}
				alt={object.alt}
				draggable={false}
				data-mono={object.mono || undefined}
			/>
			{hover && object.caption && (
				<code
					className={s.caption}
					data-flip={hover.x > window.innerWidth * 0.6 || undefined}
					style={{ left: hover.x, top: hover.y }}
				>
					{object.caption}
				</code>
			)}
		</div>
	);
}
