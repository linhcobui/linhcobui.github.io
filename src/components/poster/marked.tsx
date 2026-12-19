import s from "./poster.module.css";

/** Text with [bracketed] words set in blue (places, people). The brackets themselves aren't shown. */
export function Marked({ text }: { text: string }) {
	const parts = text.split(/\[([^\]]+)\]/);
	return parts.map((part, i) =>
		i % 2 === 1 ? (
			// biome-ignore lint/suspicious/noArrayIndexKey: fixed split of a static string
			<span key={i} className={s.mark}>
				{part}
			</span>
		) : (
			part
		),
	);
}
