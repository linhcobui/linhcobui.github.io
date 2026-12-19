// Dev-only: design mode in the preview saves the desktop layout here.
// The `.dev.ts` extension is only recognised by `next dev` (see next.config.ts),
// so this route never exists in the published site.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

type Place = Record<string, number | string>;
type Layout = { text: Record<string, Place>; objects: Record<string, Place> };

const isPlaceMap = (v: unknown): v is Record<string, Place> =>
	typeof v === "object" &&
	v !== null &&
	Object.values(v).every(
		(p) =>
			typeof p === "object" &&
			p !== null &&
			Object.values(p).every(
				(n) =>
					(typeof n === "number" && Number.isFinite(n)) ||
					["after", "before", "l", "r"].includes(n as string),
			),
	);

export async function POST(req: Request) {
	const body: unknown = await req.json();
	const layout = body as Partial<Layout>;
	if (!isPlaceMap(layout.text) || !isPlaceMap(layout.objects)) {
		return Response.json({ ok: false, error: "bad layout" }, { status: 400 });
	}
	const file = join(process.cwd(), "src/content/layout.json");
	await writeFile(
		file,
		`${JSON.stringify({ text: layout.text, objects: layout.objects }, null, "\t")}\n`,
	);
	return Response.json({ ok: true });
}
