import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	// Static HTML in ./out, served by GitHub Pages.
	output: "export",
	// /programme/ → programme/index.html, which GitHub Pages serves directly.
	trailingSlash: true,
	reactCompiler: true,
	images: { unoptimized: true },
	// Keep the dev-mode badge off the poster.
	devIndicators: false,
};

export default nextConfig;
