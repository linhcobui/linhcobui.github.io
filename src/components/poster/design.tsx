"use client";

// Design mode for the desktop poster (dev preview only).
//
// Every block on a wide screen — the text columns, the name, the links and each
// picture — is placed by src/content/layout.json. In `bun dev` you can:
//   drag            move a block — text snaps to the rib uprights (left/right)
//                   and to invisible lines spaced like the bolt holes (up/down)
//   A / align       switch the selected text between left- and right-aligned
//   click           select it: a corner handle (resize) and a top handle (rotate) appear
//   scroll on it    resize it too (text: type size, pictures: width)
//   arrows          nudge the selected block (text: ← → jump bar to bar;
//                   shift = bigger steps); + / − resize;
//                   [ / ] rotate 1° (shift = 15°); 0 straightens it
//   ⌘D / duplicate  copy the selected picture (as many times as you like)
//   delete          remove the selected copy (the original stays)
//   ⌘Z              undo
//   G               show the rib bars as guides
//   D               hide / show the design handles
// Every change is saved straight back to layout.json. Phones ignore all of this.

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import s from "./poster.module.css";
import { ALL_BARS, ALL_ROWS, barEdges, geometry, rowOffset } from "./ribs";

/**
 * Text lines up on one edge of a rib upright. `edge` picks the upright's left ("l")
 * or right ("r") edge; `side: "after"` sets the text left-aligned starting on that
 * line, `side: "before"` sets it right-aligned ending on it. So a left-aligned block
 * on bar n's right edge and a right-aligned block on its left edge keep the upright
 * itself as the gutter between them. Its top sits on snap line `row` (see ROWS in ribs.ts).
 * `rotate` is in degrees, clockwise; leave it out for 0.
 */
export type TextPlace = {
	bar: number;
	edge?: "l" | "r";
	side: "after" | "before";
	row: number;
	size: number;
	/**
	 * Optional column width, in tile widths: the text wraps and is justified to fill it.
	 * Set it with the side handle in design mode, which snaps the far edge to an upright.
	 */
	width?: number;
	rotate?: number;
};
export type ObjectPlace = { x: number; y: number; width: number; rotate?: number };
export type Layout = {
	text: Record<string, TextPlace>;
	objects: Record<string, ObjectPlace>;
};
type Kind = "text" | "objects";
type Ref = { kind: Kind; id: string };

const isDev = process.env.NODE_ENV === "development";
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

const TEXT_DEFAULT: TextPlace = { bar: 1, edge: "r", side: "after", row: -6, size: 1 };
/** which edge a block uses when `edge` isn't set (older layouts) */
const edgeOf = (t: TextPlace) => t.edge ?? (t.side === "after" ? "r" : "l");
const OBJECT_DEFAULT: ObjectPlace = { x: 2, y: 2, width: 20 };

type Ctx = {
	layout: Layout;
	design: boolean;
	selected: Ref | null;
	select: (r: Ref | null) => void;
	set: (r: Ref, place: TextPlace | ObjectPlace, commit: boolean) => void;
};

/** Copies of a picture are saved as "<name> #2", "<name> #3"… in layout.json. */
export const copyOf = (id: string) => id.match(/^(.*) #\d+$/)?.[1] ?? null;
const LayoutContext = createContext<Ctx | null>(null);

function useLayoutCtx() {
	const c = useContext(LayoutContext);
	if (!c) throw new Error("Movable needs <LayoutProvider>");
	return c;
}

export function LayoutProvider({ initial, children }: { initial: Layout; children: ReactNode }) {
	const [layout, setLayout] = useState<Layout>(initial);
	const [design, setDesign] = useState(isDev);
	const [grid, setGrid] = useState(false);
	const [selected, select] = useState<Ref | null>(null);
	const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
	const history = useRef<Layout[]>([]);
	const latest = useRef(layout);
	latest.current = layout;
	const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

	// Pick up edits made to layout.json by hand while the preview is open.
	useEffect(() => setLayout(initial), [initial]);

	const save = useCallback(() => {
		clearTimeout(saveTimer.current);
		setStatus("saving");
		saveTimer.current = setTimeout(async () => {
			try {
				const res = await fetch("/api/layout/", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(latest.current),
				});
				setStatus(res.ok ? "saved" : "error");
			} catch {
				setStatus("error");
			}
		}, 350);
	}, []);

	const set = useCallback(
		(r: Ref, place: TextPlace | ObjectPlace, commit: boolean) => {
			setLayout((l) => {
				if (commit) history.current.push(l);
				return { ...l, [r.kind]: { ...l[r.kind], [r.id]: place } };
			});
			if (commit) save();
		},
		[save],
	);

	const duplicate = useCallback(
		(r: Ref | null) => {
			if (r?.kind !== "objects") return;
			const l = latest.current;
			const base = copyOf(r.id) ?? r.id;
			let n = 2;
			while (l.objects[`${base} #${n}`]) n++;
			const id = `${base} #${n}`;
			const src = l.objects[r.id] ?? OBJECT_DEFAULT;
			const next = {
				...l,
				objects: { ...l.objects, [id]: { ...src, x: r1(src.x + 3), y: r1(src.y + 3) } },
			};
			history.current.push(l);
			setLayout(next);
			latest.current = next;
			select({ kind: "objects", id });
			save();
		},
		[save],
	);

	const remove = useCallback(
		(r: Ref | null) => {
			if (r?.kind !== "objects" || !copyOf(r.id)) return;
			const l = latest.current;
			const { [r.id]: _, ...objects } = l.objects;
			const next = { ...l, objects };
			history.current.push(l);
			setLayout(next);
			latest.current = next;
			select(null);
			save();
		},
		[save],
	);

	const undo = useCallback(() => {
		const prev = history.current.pop();
		if (!prev) return;
		setLayout(prev);
		latest.current = prev;
		save();
	}, [save]);

	useEffect(() => {
		if (!isDev) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
			if ((e.metaKey || e.ctrlKey) && e.key === "z") {
				e.preventDefault();
				undo();
				return;
			}
			if ((e.metaKey || e.ctrlKey) && e.key === "d" && design) {
				e.preventDefault();
				duplicate(selected);
				return;
			}
			if ((e.key === "Backspace" || e.key === "Delete") && design) {
				remove(selected);
				return;
			}
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			if (e.key === "d") setDesign((d) => !d);
			if (e.key === "g") setGrid((g) => !g);
			if (e.key === "Escape") select(null);
			const sel = selected;
			if (!sel || !design) return;
			const cur = latest.current[sel.kind][sel.id];
			if (!cur) return;
			const step = e.shiftKey ? 1 : 0.1;
			const move: Record<string, [number, number]> = {
				ArrowLeft: [-step, 0],
				ArrowRight: [step, 0],
				ArrowUp: [0, -step],
				ArrowDown: [0, step],
			};
			if (move[e.key]) {
				e.preventDefault();
				const [dx, dy] = move[e.key];
				if (sel.kind === "text") {
					const t = cur as TextPlace;
					set(sel, { ...t, bar: t.bar + Math.sign(dx), row: t.row + Math.sign(dy) }, true);
				} else {
					const o = cur as ObjectPlace;
					set(sel, { ...o, x: r1(o.x + dx), y: r1(o.y + dy) }, true);
				}
			}
			if (e.key === "a" && sel.kind === "text") {
				const t = cur as TextPlace;
				set(sel, { ...t, edge: edgeOf(t), side: t.side === "after" ? "before" : "after" }, true);
			}
			if (e.key === "[" || e.key === "]" || e.key === "{" || e.key === "}" || e.key === "0") {
				const turn =
					e.key === "0" ? null : (e.key === "[" || e.key === "{" ? -1 : 1) * (e.shiftKey ? 15 : 1);
				set(sel, withRotate(cur, turn === null ? 0 : (cur.rotate ?? 0) + turn), true);
			}
			if (e.key === "+" || e.key === "=" || e.key === "-") {
				const grow = e.key === "-" ? -1 : 1;
				set(sel, resize(sel.kind, cur, grow * (e.shiftKey ? 5 : 1)), true);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [selected, design, set, undo, duplicate, remove]);

	// copy / paste panel: the whole layout as text, to keep a version somewhere or bring one back
	const [panel, setPanel] = useState<string | null>(null);
	const [panelError, setPanelError] = useState(false);
	const openPanel = () => {
		setPanelError(false);
		setPanel(`${JSON.stringify(latest.current, null, "\t")}\n`);
	};
	const applyPanel = () => {
		try {
			const next = JSON.parse(panel ?? "") as Layout;
			if (typeof next.text !== "object" || typeof next.objects !== "object")
				throw new Error("not a layout");
			history.current.push(latest.current);
			setLayout(next);
			latest.current = next;
			save();
			setPanel(null);
		} catch {
			setPanelError(true);
		}
	};

	return (
		<LayoutContext.Provider value={{ layout, design: isDev && design, selected, select, set }}>
			{children}
			{isDev && grid && (
				<div className={s.grid} aria-hidden="true">
					{ALL_ROWS.map((m) => (
						<i key={`row${m}`} style={{ "--y": rowOffset(m) } as React.CSSProperties} />
					))}
					{ALL_BARS.map((n) => {
						const { l, r } = barEdges(n);
						return (
							<span key={n} style={{ "--l": l, "--r": r } as React.CSSProperties}>
								{n}
							</span>
						);
					})}
				</div>
			)}
			{isDev && (
				<div className={s.designBar} data-off={!design || undefined}>
					{design ? (
						<>
							<span>design</span>
							<span data-status={status}>
								{status === "saved" ? "saved" : status === "saving" ? "saving…" : "not saved"}
							</span>
							<button type="button" onClick={() => setGrid((g) => !g)}>
								grid
							</button>
							{selected?.kind === "text" && (
								<button
									type="button"
									onClick={() => {
										const t = latest.current.text[selected.id];
										if (t)
											set(
												selected,
												{ ...t, edge: edgeOf(t), side: t.side === "after" ? "before" : "after" },
												true,
											);
									}}
								>
									{latest.current.text[selected.id]?.side === "before"
										? "align: right"
										: "align: left"}
								</button>
							)}
							{selected?.kind === "objects" && (
								<button type="button" onClick={() => duplicate(selected)}>
									duplicate
								</button>
							)}
							{selected && copyOf(selected.id) && (
								<button type="button" onClick={() => remove(selected)}>
									delete
								</button>
							)}
							<button type="button" onClick={undo}>
								undo
							</button>
							<button type="button" onClick={() => (panel === null ? openPanel() : setPanel(null))}>
								copy / paste
							</button>
							<button type="button" onClick={() => setDesign(false)}>
								hide
							</button>
						</>
					) : (
						<button type="button" onClick={() => setDesign(true)}>
							design
						</button>
					)}
				</div>
			)}
			{isDev && design && panel !== null && (
				<div className={s.designPanel}>
					<p>
						This is your whole desktop layout. To keep a version, select all (⌘A) and copy (⌘C) it
						into a note. To bring one back, paste it over this text (⌘A, ⌘V) and press apply.
					</p>
					<textarea
						value={panel}
						spellCheck={false}
						onChange={(e) => {
							setPanel(e.target.value);
							setPanelError(false);
						}}
						onFocus={(e) => e.currentTarget.select()}
					/>
					<div>
						{panelError && <span data-error>that isn't a layout — check what was pasted</span>}
						<button type="button" onClick={() => setPanel(null)}>
							close
						</button>
						<button type="button" onClick={applyPanel}>
							apply
						</button>
					</div>
				</div>
			)}
		</LayoutContext.Provider>
	);
}

function withRotate<T extends TextPlace | ObjectPlace>(p: T, deg: number): T {
	const d = Math.round(((((deg % 360) + 540) % 360) - 180) * 10) / 10;
	const { rotate: _, ...rest } = p;
	return (d === 0 ? rest : { ...rest, rotate: d }) as T;
}

/** Grow or shrink a block by `steps` (one step = 1% for text, 0.5 width for pictures). */
function resize(kind: Kind, cur: TextPlace | ObjectPlace, steps: number): TextPlace | ObjectPlace {
	if (kind === "text") {
		const t = cur as TextPlace;
		return { ...t, size: r2(Math.max(0.3, t.size * (1 + steps * 0.01))) };
	}
	const o = cur as ObjectPlace;
	return { ...o, width: r1(Math.max(2, o.width + steps * 0.5)) };
}

/**
 * A block placed by layout.json on desktop. On phones it steps aside
 * (display: contents) and the phone layout takes over.
 */
/** All pictures, plus any copies of them made in design mode. */
export function ObjectLayer({
	objects,
}: {
	objects: { id: string; node: ReactNode; desktop: boolean }[];
}) {
	const { layout } = useLayoutCtx();
	return objects.flatMap((o) => {
		if (!o.desktop)
			return [
				<div key={o.id} className={s.phoneOnly}>
					{o.node}
				</div>,
			];
		const copies = Object.keys(layout.objects).filter((k) => copyOf(k) === o.id);
		return [o.id, ...copies].map((id) => (
			<Movable key={id} kind="objects" id={id} className={id === o.id ? undefined : s.copy}>
				{o.node}
			</Movable>
		));
	});
}

export function Movable({
	kind,
	id,
	children,
	className,
}: {
	kind: Kind;
	id: string;
	children: ReactNode;
	className?: string;
}) {
	const { layout, design, selected, select, set } = useLayoutCtx();
	const place = layout[kind][id] ?? (kind === "text" ? TEXT_DEFAULT : OBJECT_DEFAULT);
	const isSel = selected?.kind === kind && selected.id === id;
	const r: Ref = { kind, id };

	const t = place as TextPlace;
	const o = place as ObjectPlace;
	const style =
		kind === "text"
			? {
					// the bar's edge the text hangs off, in tile widths
					"--ax": barEdges(t.bar)[edgeOf(t)],
					"--ay": rowOffset(t.row),
					"--bs": t.size,
					...(t.width ? { "--aw": t.width } : {}),
					"--br": `${place.rotate ?? 0}deg`,
				}
			: {
					"--bx": `${o.x}%`,
					"--by": `${o.y}%`,
					"--bw": `${o.width}%`,
					"--br": `${place.rotate ?? 0}deg`,
				};

	/** Drag a handle: `fn` turns the pointer position into the new place. */
	const handleDrag =
		(
			fn: (
				from: TextPlace | ObjectPlace,
				c: { x: number; y: number },
				start: PointerEvent,
				ev: PointerEvent,
			) => TextPlace | ObjectPlace,
		) =>
		(e: React.PointerEvent<HTMLSpanElement>) => {
			if (!design || e.button !== 0) return;
			e.preventDefault();
			e.stopPropagation();
			const block = e.currentTarget.parentElement?.getBoundingClientRect();
			if (!block) return;
			const c = { x: block.left + block.width / 2, y: block.top + block.height / 2 };
			const from = { ...place };
			const start = e.nativeEvent;
			let last: TextPlace | ObjectPlace | null = null;
			const move = (ev: PointerEvent) => {
				last = fn(from, c, start, ev);
				set(r, last, false);
			};
			const up = () => {
				window.removeEventListener("pointermove", move);
				window.removeEventListener("pointerup", up);
				if (last) {
					set(r, from, false);
					set(r, last, true);
				}
			};
			window.addEventListener("pointermove", move);
			window.addEventListener("pointerup", up);
		};

	// side handle (text): drag the far edge to set a column width; it snaps to upright edges
	const onWidth = handleDrag((from, _c, _start, ev) => {
		const f = from as TextPlace;
		const g = geometry(window.innerWidth, window.innerHeight);
		const anchor = barEdges(f.bar)[edgeOf(f)];
		const px = (ev.clientX - g.cx) / g.T; // pointer, in tile widths
		let best = { d: Number.POSITIVE_INFINITY, w: f.width ?? 0 };
		for (const n of ALL_BARS) {
			const e = barEdges(n);
			for (const x of [e.l, e.r]) {
				const w = f.side === "after" ? x - anchor : anchor - x;
				if (w <= 0.05) continue;
				const d = Math.abs(px - x);
				if (d < best.d) best = { d, w };
			}
		}
		return { ...f, width: Math.round(best.w * 10000) / 10000 };
	});

	// corner handle: scale by how far the pointer is from the block's centre
	const onResize = handleDrag((from, c, start, ev) => {
		const d0 = Math.hypot(start.clientX - c.x, start.clientY - c.y) || 1;
		const f = Math.hypot(ev.clientX - c.x, ev.clientY - c.y) / d0;
		return kind === "text"
			? { ...from, size: r2(Math.max(0.3, (from as TextPlace).size * f)) }
			: { ...from, width: r1(Math.max(2, (from as ObjectPlace).width * f)) };
	});

	// top handle: turn with the pointer; shift snaps to 15°, and it clicks to straight near 0°
	const onRotate = handleDrag((from, c, start, ev) => {
		const a0 = Math.atan2(start.clientY - c.y, start.clientX - c.x);
		const a1 = Math.atan2(ev.clientY - c.y, ev.clientX - c.x);
		let deg = (from.rotate ?? 0) + ((a1 - a0) * 180) / Math.PI;
		if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
		else if (Math.abs(deg) < 2) deg = 0;
		return withRotate(from, deg);
	});

	const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
		if (!design || e.button !== 0) return;
		e.preventDefault();
		select(r);
		const box = (e.currentTarget.offsetParent as HTMLElement | null)?.getBoundingClientRect();
		if (!box) return;
		const from = { ...place };
		const cx = e.clientX;
		const cy = e.clientY;
		let moved = false;
		const rect = e.currentTarget.getBoundingClientRect();
		const g = geometry(window.innerWidth, window.innerHeight);
		// text: follow the pointer up/down freely; left/right, snap the block's left edge
		// (left-aligned) or right edge (right-aligned) onto whichever upright edge is nearest
		const atText = (ev: PointerEvent): TextPlace => {
			const f = from as TextPlace;
			// the block's aligned edge (left for left-aligned, right for right-aligned) snaps to the nearest upright edge
			const xEdge = (f.side === "after" ? rect.left : rect.right) + ev.clientX - cx;
			let bx = { d: Number.POSITIVE_INFINITY, bar: f.bar, edge: edgeOf(f) };
			for (const n of ALL_BARS) {
				const e = barEdges(n);
				for (const edge of ["l", "r"] as const) {
					const d = Math.abs(xEdge - (g.cx + e[edge] * g.T));
					if (d < bx.d) bx = { d, bar: n, edge };
				}
			}
			// its top snaps to the nearest hole-spaced line
			const yTop = rect.top + ev.clientY - cy;
			let by = { d: Number.POSITIVE_INFINITY, row: f.row };
			for (const m of ALL_ROWS) {
				const d = Math.abs(yTop - (g.bandTop + rowOffset(m) * g.T));
				if (d < by.d) by = { d, row: m };
			}
			return { ...f, bar: bx.bar, edge: bx.edge, row: by.row };
		};
		const at = (ev: PointerEvent): TextPlace | ObjectPlace =>
			kind === "text"
				? atText(ev)
				: {
						...(from as ObjectPlace),
						x: r1((from as ObjectPlace).x + ((ev.clientX - cx) / box.width) * 100),
						y: r1((from as ObjectPlace).y + ((ev.clientY - cy) / box.height) * 100),
					};
		const move = (ev: PointerEvent) => {
			moved = true;
			set(r, at(ev), false);
		};
		const up = (ev: PointerEvent) => {
			window.removeEventListener("pointermove", move);
			window.removeEventListener("pointerup", up);
			// commit: keep the pre-drag layout for undo, then save
			if (moved) {
				set(r, from, false);
				set(r, at(ev), true);
			}
		};
		window.addEventListener("pointermove", move);
		window.addEventListener("pointerup", up);
	};

	// a run of scroll steps counts as one change (one undo, one save)
	const wheel = useRef<{ start: TextPlace | ObjectPlace; now: TextPlace | ObjectPlace } | null>(
		null,
	);
	const wheelTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const onWheel = (e: React.WheelEvent) => {
		if (!design) return;
		const base = wheel.current?.now ?? place;
		const next = resize(kind, base, -e.deltaY / 20);
		wheel.current = { start: wheel.current?.start ?? place, now: next };
		set(r, next, false);
		clearTimeout(wheelTimer.current);
		wheelTimer.current = setTimeout(() => {
			const w = wheel.current;
			wheel.current = null;
			if (!w) return;
			set(r, w.start, false);
			set(r, w.now, true);
		}, 400);
	};

	const label =
		(kind === "text"
			? `${id}  ${t.side === "after" ? "left-aligned on" : "right-aligned on"} bar ${t.bar} ${edgeOf(t) === "l" ? "left" : "right"} edge  row ${t.row}  size ${t.size}${t.width ? "  column" : ""}`
			: `${id}  x ${o.x}  y ${o.y}  width ${o.width}`) +
		(place.rotate ? `  rotate ${place.rotate}°` : "");

	return (
		<div
			className={`${s.movable} ${kind === "text" ? s.movableText : s.movableObject} ${className ?? ""}`}
			style={style as React.CSSProperties}
			data-side={kind === "text" ? t.side : undefined}
			data-design={design || undefined}
			data-selected={(design && isSel) || undefined}
			onPointerDown={onPointerDown}
			onWheel={onWheel}
			onClickCapture={(e) => {
				// in design mode a click selects; it never follows a link
				if (design) e.preventDefault();
			}}
		>
			{children}
			{design && <span className={s.moveTag}>{label}</span>}
			{design && isSel && (
				<>
					<span
						className={s.handleRotate}
						onPointerDown={onRotate}
						title="drag to rotate (shift: 15° steps)"
					/>
					<span className={s.handleResize} onPointerDown={onResize} title="drag to resize" />
					{kind === "text" && (
						// biome-ignore lint/a11y/noStaticElementInteractions: design-mode handle, dev preview only
						<span
							className={s.handleWidth}
							data-side={t.side}
							onPointerDown={onWidth}
							onDoubleClick={() => {
								const { width: _, ...rest } = t;
								set(r, rest, true);
							}}
							title="drag to set the column width (snaps to uprights); double-click to clear"
						/>
					)}
				</>
			)}
		</div>
	);
}
