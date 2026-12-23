// Writes site-wide internal links into every page:
// - the categorized tool directory (scripts/site-tool-directory-data.mjs): in the site footer,
//   with category shortcuts below the converter on the five home pages;
// - localized information links in the footer (scripts/trust-navigation.mjs);
// - in-copy links where a page's text sends the reader to another tool
//   (scripts/contextual-tool-links-data.mjs).
// Usage: node scripts/sync-site-tool-directory.mjs [--check]
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { taiwanExamples } from "./workbench-examples.mjs";
import { brandMark, siteFooter } from "./trust-navigation.mjs";
import { contextualToolLinks, handwritingPrompts } from "./contextual-tool-links-data.mjs";
import { directoryLocales, directoryMarkerEnd, directoryMarkerStart } from "./site-tool-directory-data.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");
const localePrefixes = { "zh-tw": "zh-TW", en: "en", ja: "ja", ko: "ko" };
const blockPattern = /[ \t]*<!-- site-tool-directory:start -->[\s\S]*?<!-- site-tool-directory:end -->\n?/g;

async function findPages(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if ([".git", "node_modules", "scripts", "tests", "vendor", ".seo-data", ".claude"].includes(entry.name)) continue;
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await findPages(entryPath)));
    else if (entry.name === "index.html") files.push(entryPath);
  }
  return files;
}

export function pageContext(relativePath) {
  const segments = relativePath.split(/[\\/]/);
  const locale = localePrefixes[segments[0]] || "zh-CN";
  if (locale !== "zh-CN") segments.shift();
  segments.pop();
  return { locale, slug: segments.join("/"), isHome: segments.length === 0 };
}

export function buildDirectory(locale, currentSlug, indent) {
  const content = directoryLocales[locale];
  const pad = (depth) => indent + "  ".repeat(depth);
  const groups = content.groups.map(([title, links], index) => [
    `${pad(1)}<div class="site-directory-group"${currentSlug === "" ? ` id="tools-${index + 1}"` : ""}>`,
    `${pad(2)}<p class="site-directory-title">${title}</p>`,
    `${pad(2)}<ul>`,
    ...links.map(([slug, label]) => {
      const current = slug === currentSlug ? ' aria-current="page"' : "";
      return `${pad(3)}<li><a href="/${content.prefix}${slug}${slug ? "/" : ""}"${current}>${label}</a></li>`;
    }),
    `${pad(2)}</ul>`,
    `${pad(1)}</div>`
  ].join("\n"));
  return [
    `${indent}${directoryMarkerStart}`,
    `${indent}<nav class="site-directory" id="tool-directory" aria-label="${content.label}">`,
    ...groups,
    `${indent}</nav>`,
    `${indent}${directoryMarkerEnd}`
  ].join("\n");
}

function buildHomeSection(locale) {
  const content = directoryLocales[locale];
  const indent = "      ";
  return [
    `${indent}${directoryMarkerStart}`,
    `${indent}<section class="site-directory-band" aria-labelledby="siteDirectoryTitle">`,
    `${indent}  <h2 id="siteDirectoryTitle">${content.homeHeading}</h2>`,
    `${indent}  <nav aria-labelledby="siteDirectoryTitle">`,
    ...content.groups.map(([title], index) => `${indent}    <a href="#tools-${index + 1}">${title}</a>`),
    `${indent}  </nav>`,
    `${indent}</section>`,
    taiwanExamples(locale),
    `${indent}${directoryMarkerEnd}`
  ].join("\n");
}

const footerPattern = /<footer class="site-footer">[\s\S]*?<\/footer>/u;

function applyFooter(source, relativePath) {
  const { locale, slug } = pageContext(relativePath);
  if (slug === "word-spelling" || slug.startsWith("2048/")) return null;
  if (!footerPattern.test(source)) throw new Error(`Missing site footer in ${relativePath}`);
  const directory = buildDirectory(locale, slug, "      ");
  return source.replace(footerPattern, () => siteFooter(locale, slug, directory));
}

export function applyDirectory(source, relativePath) {
  const { locale, isHome } = pageContext(relativePath);
  let html = applyFooter(source, relativePath);
  if (html === null) return null;
  const { label, search, close, empty } = directoryLocales[locale];
  const shortcut = `<a class="tool-index" href="#tool-directory" data-search="${search}" data-close="${close}" data-empty="${empty}">${label}</a>`;
  html = html.replace(/<header class="site-header"[^>]*>[\s\S]*?<\/header>/u, header => header
    .replace(/<span class="brand-mark"[^>]*>[\s\S]*?<\/span>/u, brandMark)
    .replace(/(<a class="brand"[^>]*>[\s\S]*?<\/a>)(?:<a class="tool-index"[^>]*>.*?<\/a>)?/u, (_, brand) => brand + shortcut));
  // Home shortcuts point to the same directory as every other page.
  const anchor = /(\n[ \t]*<\/section>\n)(\n[ \t]*<section class="feature-band")/;
  html = html.replace(/<main\b[\s\S]*?<\/main>/u, main => main.replace(blockPattern, ""));
  if (!isHome) return html;
  if (!anchor.test(html)) throw new Error(`Missing converter section end in ${relativePath}`);
  const editor = html.replace(/(?:<p class="handwriting-shortcut">.*?<\/p>\n +)?<span id="inputCount">/,
    `<p class="handwriting-shortcut">${handwritingPrompts[locale][0]}</p>\n              <span id="inputCount">`);
  return editor.replace(anchor, `$1${buildHomeSection(locale)}\n$2`);
}

const contextualRules = new Map();
for (const [page, fragment, words, target] of contextualToolLinks) {
  const key = `${page ? `${page}/` : ""}index.html`;
  if (!contextualRules.has(key)) contextualRules.set(key, new Map());
  const fragments = contextualRules.get(key);
  if (!fragments.has(fragment)) fragments.set(fragment, []);
  fragments.get(fragment).push([words, target]);
}

function countOccurrences(text, value) {
  return text.split(value).length - 1;
}

// Links the first occurrence of each listed fragment inside <main>. Throws when a fragment is missing or sits in
// copy that app.js re-renders (data-i18n), so a stale rule is caught instead of silently skipped.
export function applyContextualLinks(source, relativePath) {
  const fragments = contextualRules.get(relativePath.split(path.sep).join("/"));
  if (!fragments) return source;
  const { locale } = pageContext(relativePath);
  const prefix = directoryLocales[locale].prefix;
  let html = source;
  for (const [fragment, links] of fragments) {
    let linked = fragment;
    for (const [words, target] of links) {
      if (countOccurrences(linked, words) !== 1) throw new Error(`${relativePath}: "${words}" must appear once in "${fragment}"`);
      linked = linked.replace(words, `<a href="/${prefix}${target}/">${words}</a>`);
    }
    const start = html.indexOf("<main");
    const end = html.indexOf("</main>");
    const main = html.slice(start, end).replace(/<script[\s\S]*?<\/script>/g, (script) => " ".repeat(script.length));
    if (main.includes(linked)) continue;
    if (!main.includes(fragment)) throw new Error(`${relativePath}: "${fragment}" is missing from <main>`);
    const index = start + main.indexOf(fragment);
    const before = html.slice(Math.max(0, index - 4000), index);
    const block = [...before.matchAll(/<(p|li|summary|dd|td|h[1-6])\b[^>]*>/g)].at(-1);
    if (!block) throw new Error(`${relativePath}: "${fragment}" is not inside a text block`);
    if (/data-i18n/.test(block[0])) throw new Error(`${relativePath}: "${fragment}" is in data-i18n copy`);
    const blockText = before.slice(block.index);
    if (countOccurrences(blockText, "<a ") > countOccurrences(blockText, "</a>")) {
      throw new Error(`${relativePath}: "${fragment}" is already inside a link`);
    }
    html = html.slice(0, index) + linked + html.slice(index + fragment.length);
  }
  return html;
}

export function applySiteLinks(source, relativePath) {
  const withDirectory = applyDirectory(source, relativePath);
  return withDirectory === null ? null : applyContextualLinks(withDirectory, relativePath);
}

// For generators: adds the site links to a page they are about to write or check. Other files pass through.
export function withSiteDirectory(html, filePath) {
  const relativePath = path.relative(projectRoot, filePath);
  if (path.basename(relativePath) !== "index.html" || relativePath.startsWith("..")) return html;
  return applySiteLinks(html, relativePath) ?? html;
}

export async function syncSiteLinks({ footerOnly = false } = {}) {
  const stale = [];
  let updated = 0;
  const pages = [...(await findPages(projectRoot)), path.join(projectRoot, "404.html")];
  for (const filePath of pages) {
    const relativePath = path.relative(projectRoot, filePath);
    const source = await readFile(filePath, "utf8");
    const next = (footerOnly ? applyFooter : applySiteLinks)(source, relativePath === "404.html" ? "404/index.html" : relativePath);
    if (next === null || next === source) continue;
    if (checkOnly) stale.push(path.relative(projectRoot, filePath));
    else {
      await writeFile(filePath, next);
      updated += 1;
    }
  }
  const label = footerOnly ? "Trust footer" : "Site tool directory";
  if (checkOnly) {
    if (stale.length) {
      console.error(`${label} is missing or stale on ${stale.length} pages, e.g. ${stale.slice(0, 5).join(", ")}. Run node scripts/sync-site-tool-directory.mjs.`);
      process.exit(1);
    }
    console.log(`${label} is up to date.`);
  } else {
    console.log(`Updated ${label} on ${updated} pages.`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await syncSiteLinks();
