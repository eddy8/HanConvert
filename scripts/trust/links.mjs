// Internal labels come from the same localized navigation as the tools.
export const relatedTools = {
  about: {
    origin: [""],
    study: ["chinese-handwriting-recognition", "han-character-worksheet", "photo-chinese-character-recognition"],
    languages: ["japanese-kanji-dictionary", "korean-hanja-dictionary"],
    review: ["data-sources", "contact"]
  },
  privacy: {
    requests: ["contact"]
  },
  contact: { corrections: ["data-sources"], rights: ["privacy"] },
  terms: { rights: ["data-sources"], services: ["privacy"], changes: ["contact"] },
  "data-sources": { corrections: ["contact", "terms"] }
};

export const references = {
  conversion: [["OpenCC", "https://github.com/BYVoid/OpenCC"]],
  dictionary: [
    ["Make Me a Hanzi", "https://github.com/skishore/makemeahanzi"],
    ["LGPL 3.0", "/vendor/makemeahanzi-LGPL-3.0.txt"],
    ["Unihan · UAX #38", "https://www.unicode.org/reports/tr38/"],
    ["Unicode License", "/vendor/unicode-LICENSE.txt"]
  ],
  readings: [
    ["pinyin-pro", "https://github.com/zh-lx/pinyin-pro"],
    ["pinyin-pro · MIT", "/vendor/pinyin-pro-LICENSE.txt"],
    ["@pinyin-pro/data · MIT", "/vendor/pinyin-pro-data-LICENSE.txt"],
    ["HSK 3.0", "https://github.com/ivankra/hsk30"],
    ["HSK · MIT", "/data/handwriting-words-LICENSE.txt"]
  ],
  strokes: [
    ["Hanzi Writer", "https://hanziwriter.org/docs.html"],
    ["KanjiVG", "https://kanjivg.tagaini.net/"],
    ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"]
  ],
  japanese: [
    ["KANJIDIC2", "https://www.edrdg.org/kanjidic/kanjd2index_legacy.html"],
    ["KRADFILE", "https://www.edrdg.org/krad/kradinf.html"],
    ["EDRDG", "https://www.edrdg.org/edrdg/licence.html"],
    ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
    ["Kuroshiro", "https://github.com/hexenq/kuroshiro"]
  ],
  korean: [["libhangul", "https://github.com/libhangul/libhangul"], ["대한민국 법원 · 전자가족관계등록시스템", "https://efamily.scourt.go.kr/"]],
  handwriting: [["HanziLookup", "https://github.com/gugray/hanzi_lookup"], ["Kanji Canvas", "https://github.com/asdfjkl/kanjicanvas"]],
  images: [
    ["Tesseract.js", "https://github.com/naptha/tesseract.js"],
    ["MediaPipe · Apache 2.0", "/vendor/mediapipe/LICENSE.txt"],
    ["StackBlur", "https://github.com/flozz/StackBlur"]
  ]
};
