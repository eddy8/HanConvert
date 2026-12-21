import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { locToFile, sitemapLocs } from "../scripts/sitemap-lastmod.mjs";
import { applySiteLinks, pageContext } from "../scripts/sync-site-tool-directory.mjs";
import { directoryLocales } from "../scripts/site-tool-directory-data.mjs";
import { trustSlugs } from "../scripts/trust-navigation.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = Object.values(directoryLocales).map(({ prefix }) => prefix);

test("every public page has one localized footer with a complete directory and consistent copy", async () => {
  const descriptions = new Map();
  const sitemap = await readFile(path.join(projectRoot, "sitemap.xml"), "utf8");
  const files = sitemapLocs(sitemap).map(loc => locToFile(loc)).filter(file => file !== "word-spelling/index.html");
  for (const file of [...files, "404.html"]) {
    const { locale, slug } = pageContext(file === "404.html" ? "404/index.html" : file);
    const { prefix, groups } = directoryLocales[locale];
    const html = await readFile(path.join(projectRoot, file), "utf8");
    const header = html.match(/<header class="site-header"[^>]*>([\s\S]*?)<\/header>/u)?.[1];
    assert.ok(header?.includes('class="brand-mark" aria-hidden="true">漢</span>'), file);
    const footers = [...html.matchAll(/<footer class="site-footer">([\s\S]*?)<\/footer>/gu)];
    assert.equal(footers.length, 1, file);
    const footer = footers[0][1];
    assert.ok(footer.includes(`class="brand" href="/${prefix}"`), file);
    const description = footer.match(/<p>([^<]+)<\/p>/u)?.[1];
    assert.ok(description, file);
    if (!descriptions.has(locale)) descriptions.set(locale, description);
    assert.equal(description, descriptions.get(locale), file);
    assert.match(footer, /class="footer-top" href="#top">[^<]+/u, file);
    const directory = footer.match(/<nav class="site-directory"[^>]*>([\s\S]*?)<\/nav>/u)?.[1];
    assert.equal(directory?.match(/<li>/gu)?.length, groups.flatMap(([, links]) => links).length, file);
    const nav = footer.match(/<nav class="footer-links"[^>]*>([\s\S]*?)<\/nav>/u)?.[1];
    const routes = locale === "zh-CN" ? ["blog", ...trustSlugs] : trustSlugs;
    assert.deepEqual([...nav.matchAll(/href="([^"]+)"/gu)].map(match => match[1]),
      routes.map(route => `/${prefix}${route}/`), file);
    if (routes.includes(slug)) assert.ok(nav.includes(`href="/${prefix}${slug}/" aria-current="page"`), file);
  }
  assert.equal(new Set(descriptions.values()).size, locales.length);
});

test("standalone games and spelling practice keep their own layout", () => {
  const sample = '<footer class="site-footer"><p>Independent footer</p></footer>';
  for (const file of ["word-spelling/index.html", "2048/claude/index.html", "2048/gpt/index.html"]) {
    assert.equal(applySiteLinks(sample, file), null, file);
  }
});

test("information pages link to available tools, sources and localized footer pages", async () => {
  const slugs = ["about", "contact", "data-sources", "privacy", "terms"];
  const targets = new Set();
  for (const prefix of locales) {
    for (const slug of slugs) {
      const page = path.join(prefix, slug, "index.html");
      const html = await readFile(path.join(projectRoot, page), "utf8");
      const footer = html.match(/<nav class="footer-links"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
      const current = "/" + page.replace(/index\.html$/, "");
      assert.ok(footer?.includes(`href="${current}" aria-current="page"`), page);
      assert.doesNotMatch(html, /\{email\}|undefined/);
      for (const [, href] of html.matchAll(/<a href="(\/[^"]*)"/g)) {
        targets.add(href.endsWith("/") ? href + "index.html" : href);
      }
    }
  }
  for (const target of targets) await access(path.join(projectRoot, target));
});
