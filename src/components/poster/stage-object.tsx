"use client";

import { useEffect, useRef, useState } from "react";
import type { Placement, PosterObject } from "@/content/site";
import s from "./poster.module.css";

const isDev = process.env.NODE_ENV === "development";
const round = (n: number) => Math.round(n * 10) / 10;

/**
 * One picture in the open space. In the dev preview it can be dragged (move)
 * and scrolled on (resize); its label shows the numbers to paste into site.ts.
 */
export function StageObject({ object }: { object: PosterObject }) {
	const img = useRef<HTMLImageElement>(null);
	const [missing, setMissing] = useState(false);
	const [land, setLand] = useState<Placement>(object.place);
	const [port, setPort] = useState<Placement>(object.portrait ?? object.place);
	const [portraitNow, setPortraitNow] = useState(false);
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
		if (!object.caption || e.pointerType === "touch") return;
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

	// Pick up a load error that happened before hydration.
	useEffect(() => {
		const el = img.current;
		if (el?.complete && el.naturalWidth === 0) setMissing(true);
	}, []);

	useEffect(() => {
		const mq = window.matchMedia("(max-aspect-ratio: 1/1)");
		const update = () => setPortraitNow(mq.matches);
		update();
		mq.addEventListener("change", update);
		return () => mq.removeEventListener("change", update);
	}, []);

	// Keep in step with edits to site.ts while the preview is open.
	useEffect(() => setLand(object.place), [object.place]);
	useEffect(() => setPort(object.portrait ?? object.place), [object.portrait, object.place]);

	if (missing && !isDev) return null;

	const current = portraitNow ? port : land;
	const setCurrent = portraitNow ? setPort : setLand;

	const style = {
		"--x": `${land.x}%`,
		"--y": `${land.y}%`,
		"--w": `${land.width}%`,
		"--px": `${port.x}%`,
		"--py": `${port.y}%`,
		"--pw": `${port.width}%`,
	} as React.CSSProperties;

	const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
		if (!isDev) return;
		e.preventDefault();
		const box = e.currentTarget.parentElement?.getBoundingClientRect();
		if (!box) return;
		const from = { ...current };
		const cx = e.clientX;
		const cy = e.clientY;
		const move = (ev: PointerEvent) =>
			setCurrent({
				x: round(from.x + ((ev.clientX - cx) / box.width) * 100),
				y: round(from.y + ((ev.clientY - cy) / box.height) * 100),
				width: from.width,
			});
		const up = () => {
			window.removeEventListener("pointermove", move);
			window.removeEventListener("pointerup", up);
		};
		window.addEventListener("pointermove", move);
		window.addEventListener("pointerup", up);
	};

	const onWheel = (e: React.WheelEvent) => {
		if (!isDev) return;
		setCurrent({ ...current, width: round(Math.max(2, current.width - e.deltaY * 0.02)) });
	};

	const snippet = `${portraitNow ? "portrait" : "place"}: { x: ${current.x}, y: ${current.y}, width: ${current.width} }`;

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: pointer-only extras (hover caption, dev drag); the picture's alt text carries the meaning
		// biome-ignore lint/a11y/useKeyWithClickEvents: same as above
		<div
			className={s.object}
			data-mono={object.mono || undefined}
			data-dev={isDev || undefined}
			style={style}
			onPointerDown={onPointerDown}
			onWheel={onWheel}
			onPointerMove={onPointerMove}
			onPointerLeave={() => setHover(null)}
			onClick={(e) => {
				// phones: tap toggles the caption
				if (object.caption && !isDev) setHover((h) => (h ? null : { x: e.clientX, y: e.clientY }));
			}}
		>
			{missing ? (
				<div className={s.placeholder}>
					add {object.src.replace(/^\//, "public/")}
					<br />({object.alt})
				</div>
			) : (
				// biome-ignore lint/performance/noImgElement: static export, plain img is right here
				<img
					ref={img}
					src={object.src}
					alt={object.alt}
					draggable={false}
					onError={() => setMissing(true)}
				/>
			)}
			{hover && object.caption && (
				<code
					className={s.caption}
					data-flip={hover.x > window.innerWidth * 0.6 || undefined}
					style={{ left: hover.x, top: hover.y }}
				>
					{object.caption}
				</code>
			)}
			{isDev && (
				<button
					type="button"
					className={s.devTag}
					onPointerDown={(e) => e.stopPropagation()}
					onClick={() => navigator.clipboard?.writeText(snippet)}
					title="Copy to paste into site.ts"
				>
					{snippet}
				</button>
			)}
		</div>
	);
}
