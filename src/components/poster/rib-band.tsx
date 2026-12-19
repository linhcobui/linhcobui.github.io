import type { CSSProperties } from "react";
import s from "./poster.module.css";
import { RIB_BAND } from "./ribs";
import { StageObject } from "./stage-object";

/** The overlapping ribs along the bottom of the desktop poster (hidden on phones). */
export function RibBand({ src, caption }: { src: string; caption?: string }) {
	const ribs = Array.from({ length: RIB_BAND.to - RIB_BAND.from + 1 }, (_, i) => RIB_BAND.from + i);
	return (
		<div className={s.ribBand}>
			{ribs.map((k) => (
				<div
					key={k}
					className={s.ribTile}
					style={
						{
							"--left": RIB_BAND.start + k * RIB_BAND.pitch,
							"--drop": RIB_BAND.aspect - RIB_BAND.visible,
						} as CSSProperties
					}
				>
					<StageObject
						object={{
							src,
							alt: k === 0 ? "A machined aluminium rib I designed for a satellite" : "",
							caption,
							portrait: { x: 0, y: 0, width: 100 },
						}}
					/>
				</div>
			))}
		</div>
	);
}
