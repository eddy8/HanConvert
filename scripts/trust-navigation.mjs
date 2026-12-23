import { accessibilityLabels } from "./static-localization-lib.mjs";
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

export const brandMark = '<span class="brand-mark" aria-hidden="true">漢</span>';

const footerCopy = {
  "zh-CN": ["中日韩文字工具", "返回顶部"],
  "zh-TW": ["中日韓文字工具", "回到頂端"],
  en: ["Tools for Chinese, Japanese and Korean text", "Back to top"],
  ja: ["中国語・日本語・韓国語の文字ツール", "ページ上部へ"],
  ko: ["중국어·일본어·한국어 문자 도구", "맨 위로"]
};

const languages = {
  "zh-CN": ["zh-Hans", "简体中文"], "zh-TW": ["zh-Hant", "繁體中文"],
  en: ["en", "English"], ja: ["ja", "日本語"], ko: ["ko", "한국어"]
};

function languageLinks(locale, slug) {
  // The blog and error page have no translated counterparts.
  if (slug === "404" || slug === "blog" || slug.startsWith("blog/")) return "";
  const path = slug ? slug + "/" : "";
  const links = Object.entries(languages).map(([key, [lang, name]]) => {
    const current = key === locale ? ' aria-current="page"' : "";
    return `        <a href="/${directoryLocales[key].prefix}${path}" lang="${lang}"${current}>${name}</a>`;
  });
  return `
      <nav class="footer-languages" aria-label="${accessibilityLabels[locale].language}">
${links.join("\n")}
      </nav>`;
}

export function siteFooter(locale, currentSlug, directory) {
  const prefix = directoryLocales[locale].prefix;
  const [description, top] = footerCopy[locale];
  const links = trustSlugs.map(key => {
    const current = key === currentSlug ? ' aria-current="page"' : "";
    return `        <a href="/${prefix}${key}/"${current}>${navigation[locale][key]}</a>`;
  });
  if (locale === "zh-CN") {
    const current = currentSlug === "blog" ? ' aria-current="page"' : "";
    links.unshift(`        <a href="/blog/"${current}>使用指南</a>`);
  }
  return `<footer class="site-footer">
      <div class="footer-heading">
        <a class="brand" href="/${prefix}" aria-label="JianFan.app">${brandMark}JianFan.app</a>
        <p>${description}</p>
        <a class="footer-top" href="#top">${top}<span aria-hidden="true">↑</span></a>
      </div>
${directory}${languageLinks(locale, currentSlug)}
      <nav class="footer-links" aria-label="${accessibilityLabels[locale].footer}">
${links.join("\n")}
      </nav>
    </footer>`;
}
