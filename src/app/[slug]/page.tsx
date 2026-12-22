import type { Metadata } from "next";
import { RichText } from "@/components/poster";
import s from "@/components/poster/poster.module.css";
import { site } from "@/content/site";
import { FaceGrid } from "./face-grid";

// One static page per entry in site.pages (cv, writing, research, …).
export const dynamicParams = false;

export function generateStaticParams() {
	return site.pages.map((p) => ({ slug: p.slug }));
}

const find = (slug: string) => site.pages.find((p) => p.slug === slug);

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const slug = (await params).slug;
	const page = find(slug);
	return {
		title: `${page?.title ?? ""} · ${site.meta.title}`,
		alternates: { canonical: `/${slug}/` },
	};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const page = find((await params).slug);
	if (!page) return null;
	if (page.grid && (page.grid.live || process.env.NODE_ENV === "development"))
		return <FaceGrid title={page.title} grid={page.grid} />;
	return (
		<main className={s.listPage}>
			<h1 className={s.name}>
				<a href="/" className={s.home}>
					{site.name}
				</a>
			</h1>
			<h2>{page.title}</h2>
			{(page.body.length ? page.body : [[site.pageEmpty]]).map((para) => (
				<p key={JSON.stringify(para)}>
					<RichText pieces={para} />
				</p>
			))}
			<a href="/" className={s.link}>
				{site.pageBack}
			</a>
		</main>
	);
}
