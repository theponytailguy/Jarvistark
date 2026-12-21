import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { build } from "vite";

const site = new URL(
	process.env.JARVISTARK_SITE_URL || "https://theponytailguy.github.io/Jarvistark/",
);
assert(
	site.pathname.endsWith("/") && site.protocol === "https:" && !site.search && !site.hash,
	"Use an HTTPS site URL ending in /",
);
const base = site.pathname;
await build({ base });
await build({
	base,
	build: {
		ssr: "src/render.tsx",
		outDir: "node_modules/.cache/jarvistark-site",
		copyPublicDir: false,
		emptyOutDir: true,
		rollupOptions: { output: { entryFileNames: "entry.mjs" } },
	},
});
const { render, pages, repo, version, release } = await import(
	"./node_modules/.cache/jarvistark-site/entry.mjs"
);
const template = await readFile("dist/index.html", "utf8");
const htmlEscape = (text) =>
	text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
const absolute = (path) => new URL(path, site).href;
const image = absolute("preview.jpg");
const imageAlt = "JarviStark. Plan the build. Verify the code. A violet raven beside the logo.";
for (const asset of ["preview.jpg", "raven.webp", "icon.svg"])
	assert((await readFile(join("dist", asset))).length > 0, asset);
const sitemap = [];
const allPages = [
	...pages,
	{
		path: "404.html",
		title: "Page not found | JarviStark",
		description:
			"Return to the JarviStark installation guides, agent directory and browser planner.",
	},
];
const urls = new Set(allPages.map((p) => absolute(p.path)));
const links = [];
const ids = new Map();

for (const page of allPages) {
	const { path, title, description } = page;
	const error = path === "404.html";
	const url = absolute(path);
	const content = await render(path);
	assert.equal(content.match(/<h1\b/g)?.length, 1, `Expected one H1 on ${url}`);
	const schema =
		path === ""
			? {
					"@context": "https://schema.org",
					"@type": ["SoftwareApplication", "SoftwareSourceCode"],
					name: "JarviStark",
					url,
					description,
					image,
					applicationCategory: "DeveloperApplication",
					operatingSystem: "Cross-platform",
					softwareRequirements: "Node.js 22 or newer and a compatible coding agent",
					softwareVersion: version,
					programmingLanguage: "TypeScript",
					codeRepository: repo,
					license: `${repo}/blob/main/LICENSE`,
					downloadUrl: release,
					offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
				}
			: {
					"@context": "https://schema.org",
					"@type": "WebPage",
					name: title,
					description,
					url,
					image,
					isPartOf: { "@type": "WebSite", name: "JarviStark", url: site.href },
					breadcrumb: {
						"@type": "BreadcrumbList",
						itemListElement: [
							{ "@type": "ListItem", position: 1, name: "JarviStark", item: site.href },
							{ "@type": "ListItem", position: 2, name: title, item: url },
						],
					},
				};
	const meta = [
		`<title>${htmlEscape(title)}</title>`,
		`<meta name="description" content="${htmlEscape(description)}">`,
		`<meta name="robots" content="${error ? "noindex, follow" : "index, follow, max-image-preview:large"}">`,
		...(error
			? []
			: [
					`<link rel="canonical" href="${url}">`,
					`<meta property="og:type" content="website">`,
					`<meta property="og:site_name" content="JarviStark">`,
					`<meta property="og:title" content="${htmlEscape(title)}">`,
					`<meta property="og:description" content="${htmlEscape(description)}">`,
					`<meta property="og:url" content="${url}">`,
					`<meta property="og:image" content="${image}">`,
					`<meta property="og:image:type" content="image/jpeg">`,
					`<meta property="og:image:width" content="1280">`,
					`<meta property="og:image:height" content="640">`,
					`<meta property="og:image:alt" content="${imageAlt}">`,
					`<meta name="twitter:card" content="summary_large_image">`,
					`<meta name="twitter:title" content="${htmlEscape(title)}">`,
					`<meta name="twitter:description" content="${htmlEscape(description)}">`,
					`<meta name="twitter:image" content="${image}">`,
					`<meta name="twitter:image:alt" content="${imageAlt}">`,
					`<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>`,
				]),
		...(path === ""
			? [`<link rel="preload" as="image" href="${base}raven.webp" fetchpriority="high">`]
			: []),
	].join("\n    ");
	const html = template
		.replace(/<title>.*?<\/title>/, () => meta)
		.replace('<div id="root"></div>', () => `<div id="root" data-route="${path}">${content}</div>`);
	assert(html.includes('data-route="') && html.includes(meta), "Build template changed");
	const folder = error ? "dist" : join("dist", path);
	await mkdir(folder, { recursive: true });
	await writeFile(join(folder, error ? "404.html" : "index.html"), html);
	ids.set(url, new Set([...content.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
	for (const [, href] of content.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
		const target = new URL(href, url);
		if (target.origin === site.origin) links.push([url, target]);
	}
	if (!error) sitemap.push(`  <url><loc>${htmlEscape(url)}</loc></url>`);
}
for (const [from, link] of links) {
	const hash = link.hash.slice(1);
	link.hash = "";
	assert(urls.has(link.href), `Broken link from ${from} to ${link.href}`);
	if (hash) assert(ids.get(link.href).has(hash), `Missing anchor ${hash} at ${link.href}`);
}
assert.equal(new Set(pages.map((page) => page.title)).size, pages.length);
assert.equal(new Set(pages.map((page) => page.description)).size, pages.length);
await writeFile("dist/.nojekyll", "\n");
await writeFile(
	"dist/sitemap.xml",
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.join("\n")}\n</urlset>\n`,
);
console.log(
	`Rendered ${pages.length} searchable pages, checked ${links.length} internal links and generated 404.html and sitemap.xml`,
);
