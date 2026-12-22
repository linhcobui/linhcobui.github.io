import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Script from "next/script";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { colors, themeStyle } from "@/content/theme";

// A variable grotesk with a width axis: wide-ish for the headline, condensed for the billing block.
const archivo = Archivo({
	subsets: ["latin", "latin-ext"],
	axes: ["wdth"],
	variable: "--font-archivo",
	display: "swap",
});

export const metadata: Metadata = {
	metadataBase: new URL(site.meta.url),
	title: site.meta.title,
	description: site.meta.description,
	alternates: { canonical: "/" },
	openGraph: {
		type: "profile",
		url: "/",
		siteName: site.meta.title,
		title: site.meta.title,
		description: site.meta.description,
		images: [{ url: "/og.png", width: 1200, height: 630, alt: site.meta.title }],
	},
	twitter: { card: "summary_large_image", creator: "@LinhCoBui2", images: ["/og.png"] },
};

/** Tells search engines who this page is about, and which profiles are the same person. */
const person = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: site.name,
	url: site.meta.url,
	jobTitle: "Graduate Research Assistant",
	alumniOf: {
		"@type": "CollegeOrUniversity",
		name: "Adelaide University",
		alternateName: "The University of Adelaide",
	},
	affiliation: { "@type": "CollegeOrUniversity", name: "Carnegie Mellon University" },
	award: "General Sir John Monash Scholarship",
	knowsAbout: ["robotics", "robot safety", "robot learning"],
	sameAs: site.links.map((l) => l.href).filter((h) => h.startsWith("http")),
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: colors.paper };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={archivo.variable} style={themeStyle as CSSProperties}>
			<body className="font-grotesk antialiased">
				<script
					type="application/ld+json"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD built from site.ts
					dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
				/>
				{children}
				{/* Visitor stats (Umami): live site only, so local previews aren't counted. */}
				{process.env.NODE_ENV === "production" && (
					<Script
						src="https://cloud.umami.is/script.js"
						data-website-id="fd6c460e-84f8-44b1-85a3-6067a816e5f7"
						strategy="afterInteractive"
					/>
				)}
			</body>
		</html>
	);
}
