import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { directoryLocales } from "../scripts/site-tool-directory-data.mjs";
import { handwritingExamples, taiwanExamples } from "../scripts/workbench-examples.mjs";
import { sitemapLocs, locToFile } from "../scripts/sitemap-lastmod.mjs";

const read = file => readFile(new URL("../" + file, import.meta.url), "utf8");

test("each translated page links directly to its language equivalents without JS", async () => {
  const urls = new Set(sitemapLocs(await read("sitemap.xml")));
  for (const url of urls) {
    const html = await read(locToFile(url));
    const translations = [...html.matchAll(/<link rel="alternate" hreflang="(?!x-default)([^"]+)" href="([^"]+)"/g)];
    if (translations.length < 2) continue;
    const nav = html.match(/<nav class="footer-languages"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav, url);
    const links = [...nav.matchAll(/<a href="([^"]+)" lang="([^"]+)"( aria-current="page")?>/g)];
    assert.equal(links.length, translations.length, url);
    for (const [, lang, target] of translations) {
      assert.ok(urls.has(target), target);
      const link = links.find(([, path, code]) => code === lang && path === new URL(target).pathname);
      assert.ok(link, url + " → " + target);
      assert.equal(Boolean(link[3]), target === url, target);
    }
  }
});

test("five home and handwriting pages include the current static examples", async () => {
  for (const [locale, { prefix }] of Object.entries(directoryLocales)) {
    const home = await read(prefix + "index.html");
    const pad = await read(prefix + "chinese-handwriting-recognition/index.html");
    assert.ok(home.includes(taiwanExamples(locale)), locale);
    assert.ok(pad.includes(handwritingExamples(locale)), locale);
    assert.deepEqual([...home.matchAll(/data-usage="(.*?)"/g)].map(m => m[1]), ["s2tw", "s2twp"]);
    assert.deepEqual([...pad.matchAll(/data-glyph="(.)"/gu)].map(m => m[1]), [..."未末土士日曰"]);
  }
});
