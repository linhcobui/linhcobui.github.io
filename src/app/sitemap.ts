import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: `${site.meta.url}/`, priority: 1 },
		...site.pages.map((p) => ({ url: `${site.meta.url}/${p.slug}/`, priority: 0.6 })),
	];
}
