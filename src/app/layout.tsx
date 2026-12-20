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
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: colors.paper };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={archivo.variable} style={themeStyle as CSSProperties}>
			<body className="font-grotesk antialiased">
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
