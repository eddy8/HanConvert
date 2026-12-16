import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { accessibilityLabels, loadLocalizationData } from "./static-localization-lib.mjs";
import { navigation, trustTypes, trustSlugs } from "./trust-navigation.mjs";
import { withSiteDirectory } from "./sync-site-tool-directory.mjs";
import { directoryLocales } from "./site-tool-directory-data.mjs";
import { SEO_TITLE_SUFFIX } from "./seo-metadata-rules.mjs";
import { references, relatedTools } from "./trust/links.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://jianfan.app";
const email = "admin@jianfan.app";
const revisionDates = { privacy: "2026-12-16", terms: "2026-12-16" };

const locales = {
  "zh-CN": {
    lang: "zh-CN", label: "简体中文", home: "网站首页", skip: "跳到主要内容",
    language: "页面语言"
  },
  "zh-TW": {
    lang: "zh-Hant", label: "繁體中文", home: "網站首頁", skip: "跳到主要內容",
    language: "頁面語言"
  },
  en: {
    lang: "en", label: "English", home: "Home", skip: "Skip to main content",
    language: "Page language"
  },
  ja: {
    lang: "ja", label: "日本語", home: "ホーム", skip: "メインコンテンツへ移動",
    language: "ページ言語"
  },
  ko: {
    lang: "ko", label: "한국어", home: "홈", skip: "주요 내용으로 이동",
    language: "페이지 언어"
  }
};

function localizedPath(locale, slug = "") {
  const prefix = directoryLocales[locale].prefix;
  return `/${prefix}${slug ? `${slug}/` : ""}`;
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function buildAlternates(slug) {
  return [
    ["zh-Hans", "zh-CN"], ["zh-Hant", "zh-TW"], ["en", "en"], ["ja", "ja"], ["ko", "ko"], ["x-default", "zh-CN"]
  ].map(([hreflang, locale]) => `    <link rel="alternate" hreflang="${hreflang}" href="${origin}${localizedPath(locale, slug)}" />`).join("\n");
}

function buildSchema(locale, slug, content) {
  const url = `${origin}${localizedPath(locale, slug)}`;
  const schemaName = content.title;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization", "@id": `${origin}/#organization`, name: "JianFan.app", url: `${origin}/`,
        email, logo: `${origin}/apple-touch-icon.png`, contactPoint: { "@type": "ContactPoint", email, contactType: "customer support", availableLanguage: ["zh-CN", "zh-Hant", "en", "ja", "ko"] }
      },
      {
        "@type": trustTypes[slug], "@id": `${url}#webpage`, url, name: schemaName, description: content.description,
        inLanguage: locales[locale].lang, isPartOf: { "@type": "WebSite", "@id": `${origin}/#website`, name: "JianFan.app", url: `${origin}/` },
        publisher: { "@id": `${origin}/#organization` },
        ...(["contact", "about"].includes(slug) ? { mainEntity: { "@id": `${origin}/#organization` } } : {}),
        ...(revisionDates[slug] ? { dateModified: revisionDates[slug] } : {})
      },
      {
        "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`, itemListElement: [
          { "@type": "ListItem", position: 1, name: locales[locale].home, item: `${origin}${localizedPath(locale)}` },
          { "@type": "ListItem", position: 2, name: schemaName, item: url }
        ]
      }
    ]
  };
}

function buildLanguageLinks(locale, slug) {
  return Object.entries(locales).map(([id, item]) => (
    `          <a href="${localizedPath(id, slug)}"${id === locale ? ' aria-current="page"' : ""}>${item.label}</a>`
  )).join("\n");
}

const check = process.argv.includes("--check");
const { translations } = await loadLocalizationData(projectRoot);

function sectionLinks(locale, slug, id) {
  const labels = new Map(directoryLocales[locale].groups.flatMap(([, links]) => links));
  const links = (relatedTools[slug]?.[id] ?? []).map(route => {
    const label = labels.get(route) ?? navigation[locale][route];
    if (!label) throw new Error(`Missing ${locale} label for ${route}`);
    return [label, localizedPath(locale, route)];
  });
  if (slug === "data-sources") links.push(...(references[id] ?? []));
  if (!links.length) return "";
  return `
            <ul class="trust-links">${links.map(([name, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(name)}</a></li>`).join("")}</ul>`;
}

function buildPage(locale, slug, content) {
  const meta = locales[locale];
  const nav = navigation[locale];
  const labels = accessibilityLabels[locale];
  const canonical = `${origin}${localizedPath(locale, slug)}`;
  const emailLink = `<a href="mailto:${email}">${email}</a>`;
  const date = revisionDates[slug] ? `<p class="trust-date">${nav.updated} <time datetime="${revisionDates[slug]}">${revisionDates[slug]}</time></p>` : "";
  const contact = slug === "contact" ? `<address class="contact-address">${emailLink}</address>` : "";
  const contents = Object.entries(content.sections);
  const sections = contents.map(([id, [title, ...paragraphs]]) => {
    const body = paragraphs.map(text => `<p>${escapeHtml(text).replace("{email}", emailLink)}</p>`).join("\n            ");
    return `        <article id="${id}">
          <h2>${escapeHtml(title)}</h2>
          <div>
            ${body}${sectionLinks(locale, slug, id)}
          </div>
        </article>`;
  }).join("\n");
  const schema = JSON.stringify(buildSchema(locale, slug, content), null, 2).split("\n").map(line => `      ${line}`).join("\n");

  return `<!doctype html>
<html lang="${meta.lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#07120f" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="description" content="${escapeHtml(content.description)}" />
    <title>${escapeHtml(content.title + SEO_TITLE_SUFFIX)}</title>
    <link rel="canonical" href="${canonical}" />
${buildAlternates(slug)}
    <script src="/locale-redirect.js"></script>
    <link rel="stylesheet" href="/styles.min.css" />
    <script src="/theme.js"></script>
    <!-- seo-schema:start -->
    <script type="application/ld+json">
${schema}
    </script>
    <!-- seo-schema:end -->
  </head>
  <body data-info-page="${slug}" data-locale="${locale}">
    <a class="skip-nav" href="#main">${meta.skip}</a>
    <header class="site-header" aria-label="${labels.siteHeader}">
      <a class="brand" href="${localizedPath(locale)}" aria-label="JianFan.app"><span class="brand-mark" aria-hidden="true">漢</span><span class="brand-text">JianFan.app</span></a>
      <nav class="top-actions" aria-label="${labels.primary}">
        <a class="nav-link" href="${localizedPath(locale)}">${meta.home}</a>
        <div class="language-picker privacy-language-links" role="group" aria-label="${meta.language}">
${buildLanguageLinks(locale, slug)}
        </div>
        <button class="theme-toggle" id="themeToggle" type="button" aria-pressed="false"></button>
      </nav>
    </header>
    <main id="main">
      <section class="hero-shell trust-hero" aria-labelledby="pageTitle">
        <div class="hero-copy">
          <h1 id="pageTitle">${escapeHtml(content.heading)}</h1>
          <p class="lede">${escapeHtml(content.lede)}</p>${date}${contact}
        </div>
      </section>
      <div class="trust-content">
${sections}
      </div>
    </main>
    <footer class="site-footer">
      <p>${escapeHtml(translations[locale].footerText)}</p>
      <nav class="footer-links" aria-label="${labels.footer}"></nav>
    </footer>
  </body>
</html>
`;
}

for (const locale of Object.keys(locales)) {
  const { default: pages } = await import(`./trust/${locale}.mjs`);
  for (const slug of trustSlugs) {
    const file = path.join(projectRoot, directoryLocales[locale].prefix, slug, "index.html");
    const result = withSiteDirectory(buildPage(locale, slug, pages[slug]), file);
    const current = await readFile(file, "utf8").catch(error => {
      if (error.code !== "ENOENT") throw error;
      return "";
    });
    if (current === result) continue;
    if (check) throw new Error(`${path.relative(projectRoot, file)} is out of sync with the trust page generator`);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, result);
  }
}
console.log(`${check ? "Checked" : "Generated"} ${trustSlugs.length * Object.keys(locales).length} localized information pages.`);
