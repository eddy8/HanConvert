import { directoryLocales } from "./site-tool-directory-data.mjs";

export const trustTypes = {
  about: "AboutPage", contact: "ContactPage", "data-sources": "WebPage", privacy: "WebPage", terms: "WebPage"
};
export const trustSlugs = Object.keys(trustTypes);

export const navigation = {
  "zh-CN": { about: "关于我们", contact: "联系我们", "data-sources": "数据来源", privacy: "隐私声明", terms: "使用条款", updated: "最后更新" },
  "zh-TW": { about: "關於我們", contact: "聯絡我們", "data-sources": "資料來源", privacy: "隱私權聲明", terms: "使用條款", updated: "最後更新" },
  en: { about: "About", contact: "Contact", "data-sources": "Data sources", privacy: "Privacy Statement", terms: "Terms of use", updated: "Last updated" },
  ja: { about: "JianFan.app について", contact: "お問い合わせ", "data-sources": "データの出典", privacy: "プライバシー声明", terms: "利用規約", updated: "最終更新日" },
  ko: { about: "소개", contact: "문의", "data-sources": "데이터 출처", privacy: "개인정보 보호 안내", terms: "이용약관", updated: "최종 수정일" }
};

export function trustFooter(locale, currentSlug) {
  const prefix = directoryLocales[locale].prefix;
  const labels = navigation[locale];
  const items = trustSlugs.map(key => {
    const route = key + "/";
    const current = key === currentSlug ? ' aria-current="page"' : "";
    return `        <a href="/${prefix}${route}"${current}>${labels[key]}</a>`;
  });
  if (locale === "zh-CN" && (currentSlug === "" || currentSlug === "blog" || currentSlug.startsWith("blog/"))) {
    const guide = '        <a href="/blog/">使用指南</a>';
    if (currentSlug === "") items.unshift("        <!-- blog-home-link:start -->", guide, "        <!-- blog-home-link:end -->");
    else items.unshift(guide);
  }
  return items.join("\n");
}

export function syncTrustFooter(html, locale, slug) {
  return html.replace(/(<nav class="footer-links"[^>]*>)[\s\S]*?<\/nav>/u,
    (_, open) => `${open}\n${trustFooter(locale, slug)}\n      </nav>`);
}
