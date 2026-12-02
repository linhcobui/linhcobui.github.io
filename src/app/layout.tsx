import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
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
			<body className="font-grotesk antialiased">{children}</body>
		</html>
	);
}
