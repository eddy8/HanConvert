import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { trustSlugs } from "./trust-navigation.mjs";
import { localDate, preserveExistingLastmods } from "./sitemap-lastmod.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sitemapPath = path.join(projectRoot, "sitemap.xml");
const origin = "https://jianfan.app";
const markerStart = "  <!-- trust-pages:start -->";
const markerEnd = "  <!-- trust-pages:end -->";
const locales = [
  { hreflang: "zh-Hans", prefix: "" },
  { hreflang: "zh-Hant", prefix: "zh-tw/" },
  { hreflang: "en", prefix: "en/" },
  { hreflang: "ja", prefix: "ja/" },
  { hreflang: "ko", prefix: "ko/" }
];

function url(prefix, slug) {
  return `${origin}/${prefix}${slug}/`;
}

function buildEntry(slug, locale) {
  const links = locales.map((item) => `    <xhtml:link rel="alternate" hreflang="${item.hreflang}" href="${url(item.prefix, slug)}" />`);
  links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${url("", slug)}" />`);
  return `  <url>
    <loc>${url(locale.prefix, slug)}</loc>
    <lastmod>${localDate()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
${links.join("\n")}
  </url>`;
}

// Privacy already has a separate block in the original sitemap.
const entries = trustSlugs.filter(slug => slug !== "privacy").flatMap((slug) => locales.map((locale) => buildEntry(slug, locale)));
const section = `${markerStart}\n${entries.join("\n")}\n${markerEnd}`;
const source = await readFile(sitemapPath, "utf8");
const updated = source.includes(markerStart)
  ? source.replace(new RegExp(`${markerStart}[\\s\\S]*?${markerEnd}`), section)
  : source.replace("</urlset>", `${section}\n</urlset>`);
const result = preserveExistingLastmods(source, updated);
if (process.argv.includes("--check")) {
  if (result !== source) throw new Error("Run node scripts/sync-trust-sitemap.mjs");
} else if (result !== source) await writeFile(sitemapPath, result);
console.log(`Checked ${entries.length} trust URLs in sitemap.xml.`);
