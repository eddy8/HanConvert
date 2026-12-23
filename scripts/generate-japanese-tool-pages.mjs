import { preserveToolLinks } from "./static-tool-links.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { JAPANESE_CHARACTER_CATEGORIES } from "../japanese-character-data.js";
import { SEO_DESCRIPTIONS } from "./seo-descriptions.mjs";
import { buildScenarioCluster } from "./scenario-pseo-links.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteOrigin = "https://jianfan.app";

const locales = {
  "zh-CN": { prefix: "", lang: "zh-CN", label: "简体中文", home: "网站首页", skip: "跳到主要内容", language: "界面语言", about: "关于我们", contact: "联系我们", privacy: "隐私声明", copyWord: "复制" },
  "zh-TW": { prefix: "zh-tw/", lang: "zh-Hant", label: "繁體中文", home: "網站首頁", skip: "跳到主要內容", language: "介面語言", about: "關於我們", contact: "聯絡我們", privacy: "隱私聲明", copyWord: "複製" },
  en: { prefix: "en/", lang: "en", label: "English", home: "Home", skip: "Skip to main content", language: "Language", about: "About", contact: "Contact", privacy: "Privacy Statement", copyWord: "Copy" },
  ja: { prefix: "ja/", lang: "ja", label: "日本語", home: "ホーム", skip: "メインコンテンツへ移動", language: "表示言語", about: "JianFan.app について", contact: "お問い合わせ", privacy: "プライバシー声明", copyWord: "コピー" },
  ko: { prefix: "ko/", lang: "ko", label: "한국어", home: "홈", skip: "주요 내용으로 이동", language: "인터페이스 언어", about: "소개", contact: "문의", privacy: "개인정보 보호 안내", copyWord: "복사" }
};

const relatedToolLabels = {
  "zh-CN": {
    kicker: "相关工具",
    "japanese-chinese-kanji-converter": "日中汉字三体转换",
    "japanese-kanji-converter": "日文新旧字体转换",
    "japanese-characters": "日文字符复制",
    "kanji-to-romaji": "日文汉字转罗马字",
    "chinese-to-pinyin": "汉字转拼音",
    "chinese-stroke-order": "汉字笔顺查询",
    "word-to-txt": "Word 转 TXT",
    "simplified-to-traditional": "简体转繁体",
    "traditional-to-simplified": "繁体转简体",
    "han-character-worksheet": "汉字练习纸",
    "chinese-handwriting-recognition": "手写汉字识别",
    "chinese-character-lookup": "汉字查询与结构拆解"
  },
  "zh-TW": {
    kicker: "相關工具",
    "japanese-chinese-kanji-converter": "日中漢字三體轉換",
    "japanese-kanji-converter": "日文新舊字體轉換",
    "japanese-characters": "日文字元複製",
    "kanji-to-romaji": "日文漢字轉羅馬字",
    "chinese-to-pinyin": "漢字轉拼音",
    "chinese-stroke-order": "漢字筆順查詢",
    "word-to-txt": "DOCX 轉 TXT",
    "simplified-to-traditional": "簡體轉繁體",
    "traditional-to-simplified": "繁體轉簡體",
    "han-character-worksheet": "國字練習紙",
    "chinese-handwriting-recognition": "手寫漢字辨識",
    "chinese-character-lookup": "漢字查詢與結構拆解"
  },
  en: {
    kicker: "Related tools",
    "japanese-chinese-kanji-converter": "Japanese and Chinese Kanji",
    "japanese-kanji-converter": "Shinjitai and Kyujitai",
    "japanese-characters": "Japanese Characters",
    "kanji-to-romaji": "Kanji to Romaji",
    "chinese-to-pinyin": "Chinese to Pinyin",
    "chinese-stroke-order": "Chinese stroke order",
    "word-to-txt": "Word to text",
    "simplified-to-traditional": "Simplified to Traditional",
    "traditional-to-simplified": "Traditional to Simplified",
    "han-character-worksheet": "Chinese worksheet generator",
    "chinese-handwriting-recognition": "Chinese handwriting recognition",
    "chinese-character-lookup": "Chinese character lookup"
  },
  ja: {
    kicker: "関連ツール",
    "japanese-chinese-kanji-converter": "日中漢字3種類変換",
    "japanese-kanji-converter": "旧字体・新字体変換",
    "japanese-characters": "日本語文字コピー",
    "kanji-to-romaji": "漢字・ローマ字変換",
    "chinese-to-pinyin": "中国語ピンイン変換",
    "chinese-stroke-order": "中国語漢字の筆順",
    "word-to-txt": "Word TXT 変換",
    "simplified-to-traditional": "簡体字から繁体字",
    "traditional-to-simplified": "繁体字を簡体字に変換",
    "han-character-worksheet": "漢字練習プリント",
    "chinese-handwriting-recognition": "漢字手書き検索",
    "chinese-character-lookup": "漢字の構成・部首検索"
  },
  ko: {
    kicker: "관련 도구",
    "japanese-chinese-kanji-converter": "일본·중국 한자 변환",
    "japanese-kanji-converter": "일본 신자체·구자체 변환",
    "japanese-characters": "일본어 문자 복사",
    "kanji-to-romaji": "일본어 한자 로마자 변환",
    "chinese-to-pinyin": "중국어 병음 변환",
    "chinese-stroke-order": "중국어 한자 필순",
    "word-to-txt": "DOCX TXT 변환",
    "simplified-to-traditional": "간체를 번체로",
    "traditional-to-simplified": "번체를 간체로",
    "han-character-worksheet": "한자 쓰기 연습장",
    "chinese-handwriting-recognition": "한자 필기 인식",
    "chinese-character-lookup": "한자 부수·구성요소 검색"
  }
};

const tools = {
  "japanese-chinese-kanji-converter": {
    content: {
      "zh-CN": {
        title: "日中汉字转换 - 日本汉字/简体字/繁体字在线对照 | JianFan.app",
        description: "在线转换和对照日本汉字、中国简体字与繁体字，支持三列结果、差异字对照和一键复制，文本仅在浏览器本地处理。",
        eyebrow: "日本汉字 · 简体字 · 繁体字",
        heading: "日中汉字三体转换与对照",
        lede: "输入一种汉字文本，同时获得日本汉字、中国简体字和繁体字结果。适合字形比较、资料整理和日中内容校对。",
        sourceLabel: "输入文字类型",
        sourceJapanese: "日本汉字",
        sourceSimplified: "中国简体字",
        sourceTraditional: "中国繁体字",
        inputTitle: "输入文本",
        inputPlaceholder: "粘贴日本汉字、简体字或繁体字文本...",
        sample: "示例",
        clear: "清空",
        convert: "转换并对照",
        outputJapanese: "日本汉字",
        outputSimplified: "中国简体字",
        outputTraditional: "中国繁体字",
        copy: "复制",
        comparisonKicker: "三体差异",
        comparisonTitle: "日本汉字、简体字、繁体字对照表",
        comparisonEmpty: "转换后会在这里列出不同字形及出现次数。",
        count: "出现次数",
        disclaimer: "本工具转换汉字字形，不会把日语句子翻译成中文；正式姓名、地名和专业文本仍需人工确认。",
        featureTitle: "一次输入，完成三种汉字字形比较",
        featureIntro: "这款中日汉字转换工具支持中文繁体字、简体字、日文汉字相互转换，适用于日中汉字转换、日本汉字转简体字、中文汉字转日文汉字以及中日汉字比较。",
        cards: [
          ["正确处理转换来源", "先选择输入文字类型，再按日本、简体或繁体对应链路完成日文汉字转换和中文汉字字形转换，避免使用错误方向。"],
          ["差异字自动汇总", "并排进行日文汉字、简体字和繁体字对照，仅列出存在差异的汉字，并合并重复字形、统计出现次数。"],
          ["浏览器本地处理", "文本不上传服务器，可分别复制三种结果；转换能力基于 OpenCC。"]
        ],
        examplesTitle: "常见日本汉字、简体字与繁体字对照",
        examplesIntro: "三套标准既有相同字形，也有各自简化后的写法。下面这些常见字可以帮助判断输入类型和核对转换方向。",
        examplesAria: "日本汉字、简体字与繁体字示例对照表",
        examples: [
          ["国", "国", "國", "日本新字体与中国简体字相同"],
          ["学", "学", "學", "日本新字体与中国简体字相同"],
          ["芸", "艺", "藝", "三种标准的字形不同"],
          ["図", "图", "圖", "三种标准的字形不同"]
        ],
        exampleNote: "差异说明",
        faqTitle: "日中汉字转换常见问题",
        faqs: [
          ["把中文汉字转换成日本汉字，就是翻译成日语吗？", "不是。本页只转换汉字字形，不改变词序、语法和词义，也不会自动添加平假名或片假名。需要自然日语时仍应使用翻译工具。"],
          ["日本新字体和中国简体字是同一套标准吗？", "不是。两者分别在日本和中国大陆形成并标准化，有些字形相同，例如“国”和“学”；也有“芸／艺”“図／图”等不同写法。"],
          ["怎样选择输入文字类型？", "按原文实际使用的标准选择日本汉字、中国简体字或中国繁体字。来源不确定时，可先观察“艺／藝／芸”“图／圖／図”等差异明显的字。"],
          ["为什么有些汉字转换后没有变化？", "许多汉字在三套标准中共用同一 Unicode 字符或常用字形，因此结果保持不变是正常现象，并不表示转换失败。"],
          ["姓名、地名和专业术语可以直接采用转换结果吗？", "不建议直接用于正式场景。姓名、地名、机构名、异体字及专业术语可能有约定写法，应结合原始资料或官方来源复核。"]
        ],
        sampleText: "日本語の国と学、芸術と図書館の漢字表記を比較します。"
      },
      "zh-TW": {
        title: "日中漢字轉換 - 日本漢字/簡體字/繁體字線上對照 | JianFan.app",
        description: "線上轉換和對照日本漢字、中國簡體字與繁體字，支援三欄結果、差異字對照和一鍵複製，文字僅在瀏覽器本機處理。",
        eyebrow: "日本漢字 · 簡體字 · 繁體字",
        heading: "日中漢字三體轉換與對照",
        lede: "輸入一種漢字文字，同時取得日本漢字、中國簡體字和繁體字結果，適合字形比較、資料整理和日中內容校對。",
        sourceLabel: "輸入文字類型",
        sourceJapanese: "日本漢字",
        sourceSimplified: "中國簡體字",
        sourceTraditional: "中國繁體字",
        inputTitle: "輸入文字",
        inputPlaceholder: "貼上日本漢字、簡體字或繁體字文字...",
        sample: "範例",
        clear: "清空",
        convert: "轉換並對照",
        outputJapanese: "日本漢字",
        outputSimplified: "中國簡體字",
        outputTraditional: "中國繁體字",
        copy: "複製",
        comparisonKicker: "三體差異",
        comparisonTitle: "日本漢字、簡體字、繁體字對照表",
        comparisonEmpty: "轉換後會在這裡列出不同字形及出現次數。",
        count: "出現次數",
        disclaimer: "本工具轉換漢字字形，不會把日語句子翻譯成中文；正式姓名、地名和專業文字仍需人工確認。",
        featureTitle: "一次輸入，完成三種漢字字形比較",
        featureIntro: "這款中日漢字轉換工具支援中文繁體字、簡體字、日文漢字相互轉換，適用於日中漢字轉換、日本漢字轉簡體字、中文漢字轉日文漢字以及中日漢字比較。",
        cards: [
          ["正確處理轉換來源", "先選擇輸入文字類型，再依日本、簡體或繁體對應鏈路完成日文漢字轉換和中文漢字字形轉換，避免使用錯誤方向。"],
          ["差異字自動彙整", "並排進行日文漢字、簡體字和繁體字對照，只列出存在差異的漢字，並合併重複字形、統計出現次數。"],
          ["瀏覽器本機處理", "文字不會上傳伺服器，可分別複製三種結果；轉換能力基於 OpenCC。"]
        ],
        examplesTitle: "常見日本漢字、簡體字與繁體字對照",
        examplesIntro: "三套標準既有相同字形，也有各自簡化後的寫法。以下常見字可協助判斷輸入類型並核對轉換方向。",
        examplesAria: "日本漢字、簡體字與繁體字範例對照表",
        examples: [
          ["国", "国", "國", "日本新字體與中國簡體字相同"],
          ["学", "学", "學", "日本新字體與中國簡體字相同"],
          ["芸", "艺", "藝", "三種標準的字形不同"],
          ["図", "图", "圖", "三種標準的字形不同"]
        ],
        exampleNote: "差異說明",
        faqTitle: "日中漢字轉換常見問題",
        faqs: [
          ["把中文漢字轉成日本漢字，就是翻譯成日文嗎？", "不是。本頁只轉換漢字字形，不會改寫詞序、文法與詞義，也不會自動加入平假名或片假名。需要自然日文時仍應使用翻譯工具。"],
          ["日本新字體和中國簡體字是同一套標準嗎？", "不是。兩者分別在日本和中國大陸形成並標準化，有些字形相同，例如「国」和「学」；也有「芸／艺」「図／图」等不同寫法。"],
          ["應該怎麼選擇輸入文字類型？", "依原文實際使用的標準選擇日本漢字、中國簡體字或中國繁體字。來源不確定時，可先觀察「艺／藝／芸」「图／圖／図」等差異明顯的字。"],
          ["為什麼有些漢字轉換後沒有變化？", "許多漢字在三套標準中共用相同 Unicode 字元或常用字形，因此結果保持不變是正常現象，不代表轉換失敗。"],
          ["姓名、地名和專業術語可以直接採用轉換結果嗎？", "不建議直接用於正式情境。姓名、地名、機構名、異體字與專業術語可能有慣用寫法，應搭配原始資料或官方來源複核。"]
        ],
        sampleText: "日本語の国と学、芸術と図書館の漢字表記を比較します。"
      },
      en: {
        title: "Chinese to Japanese Kanji Converter | JianFan.app",
        description: "Convert Chinese to Japanese kanji and compare Japanese, Simplified Chinese, and Traditional Chinese in three columns with a changed-glyph table in your browser.",
        eyebrow: "Simplified Chinese · Traditional Chinese · Japanese Kanji",
        heading: "Chinese to Kanji Converter",
        lede: "Enter Japanese kanji, Simplified Chinese, or Traditional Chinese. Convert Chinese characters to modern Japanese kanji and compare all three forms side by side.",
        sourceLabel: "Input character type",
        sourceJapanese: "Japanese kanji",
        sourceSimplified: "Simplified Chinese",
        sourceTraditional: "Traditional Chinese",
        inputTitle: "Input text",
        inputPlaceholder: "Paste Japanese kanji, Simplified Chinese, or Traditional Chinese...",
        sample: "Sample",
        clear: "Clear",
        convert: "Convert",
        outputJapanese: "Japanese kanji",
        outputSimplified: "Simplified Chinese",
        outputTraditional: "Traditional Chinese",
        copy: "Copy",
        comparisonKicker: "Three-way differences",
        comparisonTitle: "Japanese, Simplified, and Traditional comparison",
        comparisonEmpty: "Changed glyphs and occurrence counts will appear here after conversion.",
        count: "Occurrences",
        disclaimer: "A Chinese to Kanji translator in this context converts kanji glyph forms only; it does not translate Chinese sentences into natural Japanese, add kana or pronunciation, or translate Japanese sentences into Chinese. Review official names, places, and specialist text manually.",
        featureTitle: "Japanese, Simplified and Traditional Chinese Kanji Converter",
        featureIntro: "Built for Chinese to Kanji conversion, Chinese characters to Japanese Kanji, Simplified Chinese to Japanese kanji, Traditional Chinese to Japanese kanji, Japanese-to-Simplified conversion, Japanese-Chinese kanji comparison, and three-way glyph review.",
        cards: [
          ["Source-aware conversion", "This Japanese and Chinese Kanji Converter lets you select Japanese, Simplified, or Traditional as the input character type for Japanese Kanji conversion, including Chinese characters into modern Japanese Kanji (Shinjitai)."],
          ["Deduplicated differences", "Use the Chinese-Japanese Kanji converter and comparator to compare Japanese and Chinese Kanji side by side, review orthographic differences, and merge repeated differences with counts."],
          ["Local browser processing", "Text is not uploaded. Copy each result independently; conversion is powered by OpenCC."]
        ],
        examplesTitle: "Common Japanese, Simplified, and Traditional forms",
        examplesIntro: "The three standards share many characters, but their modern simplifications do not always match. These examples help identify the source script and verify the conversion direction.",
        examplesAria: "Examples comparing Japanese Kanji, Simplified Chinese, and Traditional Chinese",
        examples: [
          ["国", "国", "國", "Japanese and Simplified Chinese match"],
          ["学", "学", "學", "Japanese and Simplified Chinese match"],
          ["芸", "艺", "藝", "All three standards use different forms"],
          ["図", "图", "圖", "All three standards use different forms"]
        ],
        exampleNote: "Difference",
        faqTitle: "Chinese and Japanese Kanji converter questions",
        faqs: [
          ["Does converting Chinese characters to Japanese Kanji translate the text into Japanese?", "No. The converter changes character forms only. It does not rewrite Chinese grammar, choose Japanese vocabulary, add kana, or translate a sentence into natural Japanese."],
          ["Are Japanese Shinjitai and Simplified Chinese the same system?", "No. Japan and Mainland China standardized their modern forms separately. Some forms match, such as 国 and 学, while others differ, such as Japanese 芸 and 図 versus Simplified Chinese 艺 and 图."],
          ["Which input character type should I select?", "Choose the standard used by the source text: Japanese Kanji, Simplified Chinese, or Traditional Chinese. If the source is unclear, distinctive sets such as 芸／艺／藝 and 図／图／圖 can help identify it."],
          ["Why do some characters stay unchanged?", "Many Han characters use the same Unicode character or common written form across all three standards. An unchanged result is expected and does not mean conversion failed."],
          ["Can I use the result for names, places, or official documents?", "Treat it as a comparison aid. Personal names, place names, organization names, variant characters, and specialist terms may follow established forms that require an official source check."]
        ],
        sampleText: "汉字转换：国家、学习、艺术、图书馆。",
        defaultSourceType: "simplified"
      },
      ja: {
        title: "日本語漢字を簡体字に変換 - 日中漢字変換ツール | JianFan.app",
        description: "日本語の漢字を中国語の簡体字・繁体字に変換し、3種類の漢字表記を並べて比較できます。変更字の対応表とコピーに対応し、ブラウザー内で処理します。",
        eyebrow: "日本語漢字 · 簡体字 · 繁体字",
        heading: "日本語漢字を簡体字・繁体字に変換",
        lede: "1つのテキストから日本語漢字、中国語簡体字、中国語繁体字を同時に表示し、日中漢字の違いを確認できます。",
        sourceLabel: "入力文字の種類",
        sourceJapanese: "日本語漢字",
        sourceSimplified: "中国語簡体字",
        sourceTraditional: "中国語繁体字",
        inputTitle: "入力テキスト",
        inputPlaceholder: "日本語漢字、簡体字、繁体字のテキストを貼り付けてください...",
        sample: "サンプル",
        clear: "クリア",
        convert: "変換して比較",
        outputJapanese: "日本語漢字",
        outputSimplified: "中国語簡体字",
        outputTraditional: "中国語繁体字",
        copy: "コピー",
        comparisonKicker: "3種類の差分",
        comparisonTitle: "日本語漢字・簡体字・繁体字の対応表",
        comparisonEmpty: "変換後、異なる字形と出現回数がここに表示されます。",
        count: "出現回数",
        disclaimer: "このツールは漢字の字形を変換するもので、日本語の文章を中国語へ翻訳するものではありません。氏名・地名・専門文書は確認してください。",
        featureTitle: "一度の入力で3種類の漢字を比較",
        featureIntro: "この日中（簡・繁）漢字変換ツールは、「簡体字に変換」「日本語漢字 簡体字 変換」「日中漢字変換」に加え、中国語の漢字を日本の漢字に変換して比較する用途に対応します。",
        cards: [
          ["入力元に合わせて変換", "日本語・簡体字・繁体字から入力文字の種類を選び、日本語漢字への変換を含む正しい経路で3種類を生成します。"],
          ["異なる漢字を自動集計", "日本の漢字と中国語の簡体字・繁体字を比較し、字形が異なる漢字だけを抽出して出現回数を表示します。"],
          ["ブラウザー内で処理", "入力内容はサーバーへ送信されません。各結果を個別にコピーでき、OpenCC を基に変換します。"]
        ],
        examplesTitle: "日本語漢字・簡体字・繁体字の代表的な違い",
        examplesIntro: "3種類の漢字には共通する字形と、それぞれ異なる簡略形があります。入力元の判別や変換結果の確認に使える代表例です。",
        examplesAria: "日本語漢字・簡体字・繁体字の例を比較する表",
        examples: [
          ["国", "国", "國", "日本の新字体と簡体字が同じ"],
          ["学", "学", "學", "日本の新字体と簡体字が同じ"],
          ["芸", "艺", "藝", "3種類で字形が異なる"],
          ["図", "图", "圖", "3種類で字形が異なる"]
        ],
        exampleNote: "違い",
        faqTitle: "日中漢字変換のよくある質問",
        faqs: [
          ["中国語の漢字を日本の漢字に変換すると、日本語訳になりますか？", "いいえ。このページが変換するのは漢字の字形だけです。語順や文法、単語の意味は翻訳せず、ひらがな・カタカナや読み方も追加しません。"],
          ["日本の新字体と中国語の簡体字は同じですか？", "同じ体系ではありません。日本と中国大陸で別々に標準化されました。「国」「学」のように同じ字もありますが、「芸／艺」「図／图」のように異なる字もあります。"],
          ["入力文字の種類はどう選べばよいですか？", "原文が日本語漢字、中国語簡体字、中国語繁体字のどれで書かれているかに合わせて選択します。不明な場合は「芸／艺／藝」「図／图／圖」などを手掛かりにできます。"],
          ["変換しても形が変わらない漢字があるのはなぜですか？", "3種類で同じ Unicode 文字や一般的な字形を共有する漢字が多いためです。変化しない結果も正常で、変換失敗ではありません。"],
          ["氏名・地名・専門用語にもそのまま使えますか？", "確認用として利用し、正式な表記は原資料や公的資料で照合してください。人名、地名、組織名、異体字、専門用語には慣用表記がある場合があります。"]
        ],
        sampleText: "日本語の国と学、芸術と図書館の漢字表記を比較します。"
      },
      ko: {
        title: "일본 한자·중국어 간체·번체 변환기 | JianFan.app",
        description: "일본 한자, 중국어 간체, 번체를 세 열로 변환·비교하고 다른 글자 대조표와 복사 기능을 제공합니다. 텍스트는 브라우저에서 처리됩니다.",
        eyebrow: "일본 한자 · 간체 · 번체",
        heading: "일본 한자와 중국어 간체·번체 변환",
        lede: "한 가지 표기를 입력하면 일본 한자, 중국어 간체, 번체 결과를 함께 표시해 글자 차이를 쉽게 확인할 수 있습니다.",
        sourceLabel: "입력 문자 유형",
        sourceJapanese: "일본 한자",
        sourceSimplified: "중국어 간체",
        sourceTraditional: "중국어 번체",
        inputTitle: "입력 텍스트",
        inputPlaceholder: "일본 한자, 간체 또는 번체 텍스트를 붙여 넣으세요...",
        sample: "예시",
        clear: "지우기",
        convert: "변환하고 비교",
        outputJapanese: "일본 한자",
        outputSimplified: "중국어 간체",
        outputTraditional: "중국어 번체",
        copy: "복사",
        comparisonKicker: "세 가지 표기 차이",
        comparisonTitle: "일본 한자·간체·번체 대조표",
        comparisonEmpty: "변환 후 다른 글자와 등장 횟수가 여기에 표시됩니다.",
        count: "등장 횟수",
        disclaimer: "이 도구는 한자 글자 모양을 변환하며 일본어 문장을 중국어로 번역하지 않습니다. 공식 이름, 지명, 전문 문서는 직접 확인하세요.",
        featureTitle: "한 번 입력해 세 가지 한자 표기 비교",
        featureIntro: "온라인 일본 한자 변환 및 중국어 간체·번체 변환 도구로, 중국 한자를 일본 한자로 변환하고 일본 한자·간체·번체 비교 결과를 한눈에 확인할 수 있습니다.",
        cards: [
          ["입력 유형별 변환", "일본어·간체·번체 중 입력 유형을 선택해 일본 한자로 변환하는 과정을 포함한 올바른 경로로 세 결과를 생성합니다."],
          ["다른 글자 자동 정리", "세 결과에서 모양이 다른 한자만 추출하고 중복을 합쳐 등장 횟수를 표시합니다."],
          ["브라우저 로컬 처리", "텍스트를 서버에 업로드하지 않으며 각 결과를 따로 복사할 수 있습니다. 변환은 OpenCC 기반입니다."]
        ],
        examplesTitle: "일본 한자·간체·번체의 대표 글자 비교",
        examplesIntro: "세 문자 표준에는 같은 글자도 있고 서로 다르게 간략화된 글자도 있습니다. 아래 예시로 입력 유형을 구분하고 변환 방향을 확인할 수 있습니다.",
        examplesAria: "일본 한자, 중국어 간체와 번체 예시 비교표",
        examples: [
          ["国", "国", "國", "일본 신자체와 중국 간체가 같음"],
          ["学", "学", "學", "일본 신자체와 중국 간체가 같음"],
          ["芸", "艺", "藝", "세 표준의 글자 모양이 다름"],
          ["図", "图", "圖", "세 표준의 글자 모양이 다름"]
        ],
        exampleNote: "차이",
        faqTitle: "일본·중국 한자 변환 자주 묻는 질문",
        faqs: [
          ["중국 한자를 일본 한자로 바꾸면 일본어 번역이 되나요?", "아닙니다. 이 도구는 한자 글자 모양만 변환합니다. 어순, 문법과 단어 뜻을 번역하지 않으며 히라가나, 가타카나 또는 읽는 법도 추가하지 않습니다."],
          ["일본 신자체와 중국어 간체는 같은 체계인가요?", "같은 체계가 아닙니다. 일본과 중국 대륙에서 따로 표준화했습니다. 国, 学처럼 같은 글자도 있지만 일본의 芸, 図와 중국 간체의 艺, 图처럼 다른 글자도 있습니다."],
          ["입력 문자 유형은 어떻게 선택하나요?", "원문이 실제로 사용하는 표준에 따라 일본 한자, 중국어 간체 또는 번체를 선택하세요. 출처가 불분명하면 芸／艺／藝, 図／图／圖처럼 차이가 뚜렷한 글자를 확인할 수 있습니다."],
          ["변환 후에도 바뀌지 않는 한자가 있는 이유는 무엇인가요?", "세 표준이 같은 Unicode 문자나 일반 글자 모양을 공유하는 경우가 많기 때문입니다. 결과가 같아도 정상이며 변환 실패를 뜻하지 않습니다."],
          ["이름, 지명과 전문 용어에 결과를 바로 사용해도 되나요?", "비교와 확인 용도로 사용하세요. 인명, 지명, 기관명, 이체자와 전문 용어에는 관용 표기가 있을 수 있으므로 원문이나 공식 자료로 다시 확인해야 합니다."]
        ],
        sampleText: "日本語の国と学、芸術と図書館の漢字表記を比較します。"
      }
    }
  },
  "japanese-characters": {
    content: {
      "zh-CN": {
        title: "日文字符复制 - 平假名、片假名与日文符号 | JianFan.app",
        description: "日文符号与假名在线复制工具，可一键复制平假名、片假名、半角片假名、小写假名、浊音和常用日文符号，支持分类筛选、搜索与整组复制，免费使用。",
        eyebrow: "平假名 · 片假名 · 日文符号",
        heading: "日文字符查找与复制",
        lede: "按分类浏览完整日文字符，点击单字即可复制，也可以搜索罗马音或一次复制当前分类。",
        searchLabel: "搜索日文字符",
        searchPlaceholder: "输入字符或罗马音，例如：あ、ka、shi",
        all: "全部",
        categories: { hiragana: "平假名", katakana: "片假名", halfwidth: "半角片假名", symbols: "日文符号" },
        copyVisible: "复制当前结果",
        recentTitle: "最近复制",
        recentEmpty: "本次访问还没有复制字符",
        resultTemplate: "显示 {count} 个字符",
        featureTitle: "常用日文字元集中查找和复制",
        featureIntro: "覆盖标准与小写假名、浊音、半浊音、半角片假名、重复符号和日本年代符号。",
        cards: [["点击即复制", "每个字符都是独立按钮，复制后可直接粘贴到文档、社交平台或设计工具。"], ["分类与罗马音搜索", "可按平假名、片假名、半角和符号筛选，也能用字符或罗马音查找。"], ["无需上传内容", "字符表和复制操作完全在浏览器中运行，不会向服务器发送输入内容。"]],
        howTitle: "如何查找并复制日文字符",
        steps: ["先选择平假名、片假名、半角片假名或日文符号分类。", "输入日文字符或 ka、shi 等罗马音，缩小字符范围。", "点击单个字符立即复制，或复制当前筛选结果后粘贴到目标位置。"],
        faqTitle: "日文字符复制常见问题",
        faqs: [
          ["复制的是图片还是文字？", "复制结果是可编辑的 Unicode 文本，不是图片。可以直接用于文档、聊天、表格和网页表单。"],
          ["全角片假名和半角片假名有什么区别？", "全角片假名是现代日文排版的常用形式；半角片假名主要用于旧系统、特定表单和兼容场景。提交前应按目标平台要求选择。"],
          ["可以用罗马音查找平假名和片假名吗？", "可以。搜索框支持常见假名读音，例如输入 ka 可找到 か、カ 和 ｶ。它用于查找字符，不会把完整日语句子自动转换为假名。"],
          ["为什么某些日文符号在不同设备上外观不同？", "这些字符使用设备字体显示。日本年号、组合符号或兼容字符可能因字体和系统支持程度不同而改变字形，复制的 Unicode 字符本身不会变成图片。"]
        ],
      },
      "zh-TW": {
        title: "日文字體複製 - 平假名、片假名與日文字元 | JianFan.app",
        description: "日文符號與假名線上複製工具，可一鍵複製平假名、片假名、半形片假名、小寫假名、濁音和常用日文符號，支援分類篩選、搜尋與整組複製，免費使用。",
        eyebrow: "平假名 · 片假名 · 日文字元",
        heading: "日文字體與日文字元複製",
        lede: "依分類瀏覽完整日文字符，點選單字即可複製，也可以搜尋羅馬音或一次複製目前分類。",
        searchLabel: "搜尋日文字符",
        searchPlaceholder: "輸入字符或羅馬音，例如：あ、ka、shi",
        all: "全部",
        categories: { hiragana: "平假名", katakana: "片假名", halfwidth: "半形片假名", symbols: "日文符號" },
        copyVisible: "複製目前結果",
        recentTitle: "最近複製",
        recentEmpty: "本次瀏覽還沒有複製字符",
        resultTemplate: "顯示 {count} 個字符",
        featureTitle: "常用日文字元集中查找和複製",
        featureIntro: "涵蓋標準與小寫假名、濁音、半濁音、半形片假名、重複符號和日本年號符號。",
        cards: [["點選即可複製", "每個字符都是獨立按鈕，複製後可直接貼到文件、社群平台或設計工具。"], ["分類與羅馬音搜尋", "可依平假名、片假名、半形和符號篩選，也能使用字符或羅馬音查找。"], ["不需上傳內容", "字符表和複製操作完全在瀏覽器中運行，不會向伺服器傳送輸入內容。"]],
        howTitle: "如何查找並複製日文字元",
        steps: ["先選擇平假名、片假名、半形片假名或日文符號分類。", "輸入日文字元或 ka、shi 等羅馬字，縮小字元範圍。", "點選單一字元立即複製，或複製目前篩選結果後貼到需要的位置。"],
        faqTitle: "日文字元複製常見問題",
        faqs: [
          ["複製的是圖片還是文字？", "複製結果是可編輯的 Unicode 文字，不是圖片，可直接用於文件、聊天、試算表和網頁表單。"],
          ["全形片假名和半形片假名有什麼不同？", "全形片假名是現代日文排版的常用形式；半形片假名多用於舊系統、特定表單和相容情境，請依目標平台要求選擇。"],
          ["可以用羅馬字查找平假名和片假名嗎？", "可以。搜尋框支援常見假名讀音，例如輸入 ka 可找到 か、カ 和 ｶ。此功能用於查找字元，不會把完整日文句子自動轉成假名。"],
          ["為什麼某些日文符號在不同裝置上外觀不同？", "這些字元由裝置字型顯示。日本年號、組合符號或相容字元可能因字型及系統支援不同而改變外觀，但複製的 Unicode 字元不會變成圖片。"]
        ],
      },
      en: {
    title: "Japanese Character Copy - Hiragana, Katakana, Symbols | JianFan.app",
    structuredName: "Japanese Character Copy - Hiragana, Katakana, Symbols",
    description: "Find and copy Hiragana, Katakana, half-width Kana, small Kana, voiced characters, and Japanese symbols online with category filters, details, and Romaji search.",
        eyebrow: "Hiragana · Katakana · Japanese symbols",
        heading: "Find and Copy Japanese Characters",
        lede: "Browse a complete categorized character set, click any character to copy it, search by romaji, or copy the current results at once.",
        searchLabel: "Search Japanese characters",
        searchPlaceholder: "Enter a character or romaji, such as あ, ka, or shi",
        all: "All",
        categories: { hiragana: "Hiragana", katakana: "Katakana", halfwidth: "Half-width Kana", symbols: "Japanese symbols" },
        copyVisible: "Copy current results",
        recentTitle: "Recently copied",
        recentEmpty: "No characters copied during this visit",
        resultTemplate: "Showing {count} characters",
        featureTitle: "A focused Japanese character copy tool",
        featureIntro: "Includes standard and small Kana, voiced and semi-voiced forms, half-width Katakana, iteration marks, and Japanese era symbols.",
        cards: [["Click to copy", "Every character is a separate button ready to paste into documents, social posts, or design tools."], ["Categories and romaji search", "Filter Hiragana, Katakana, half-width forms, and symbols, or search by character and romaji."], ["Browser-local interaction", "The character list and clipboard workflow run in your browser without sending input to a server."]],
        howTitle: "How to find and copy Japanese characters",
        steps: ["Choose Hiragana, Katakana, half-width Kana, or Japanese symbols.", "Enter a character or a common romaji reading such as ka or shi to narrow the list.", "Click one character to copy it, or copy all currently filtered results and paste them where needed."],
        faqTitle: "Japanese character copy and paste FAQ",
        faqs: [
          ["Does the tool copy an image or editable text?", "It copies editable Unicode text, not an image, so the result can be pasted into documents, messages, spreadsheets, and web forms."],
          ["What is the difference between full-width and half-width Katakana?", "Full-width Katakana is standard in modern Japanese text. Half-width Katakana remains useful for legacy systems, constrained fields, and compatibility workflows."],
          ["Can I search Hiragana and Katakana by romaji?", "Yes. Common readings are indexed, so searching ka finds か, カ, and ｶ. This is a character finder, not a full Japanese sentence-to-kana converter."],
          ["Why do some Japanese symbols look different after pasting?", "The receiving app chooses the font. Era marks, enclosed forms, and compatibility characters can vary by font or operating system even though the copied Unicode character is unchanged."]
        ],
      },
      ja: {
        title: "日本語文字コピー - ひらがな・カタカナ・記号一覧 | JianFan.app",
        description: "ひらがな、カタカナ、半角カナ、小書き文字、濁音、日本語記号を一覧から検索してコピーできます。カテゴリ絞り込みとローマ字検索に対応。",
        eyebrow: "ひらがな · カタカナ · 日本語記号",
        heading: "日本語文字一覧・コピー",
        lede: "日本語の文字をカテゴリ別に探し、1文字ずつコピーできます。ローマ字検索や表示中の文字の一括コピーにも対応します。",
        searchLabel: "日本語文字を検索",
        searchPlaceholder: "文字またはローマ字を入力（例：あ、ka、shi）",
        all: "すべて",
        categories: { hiragana: "ひらがな", katakana: "カタカナ", halfwidth: "半角カナ", symbols: "日本語記号" },
        copyVisible: "表示中をコピー",
        recentTitle: "最近コピーした文字",
        recentEmpty: "このページではまだ文字をコピーしていません",
        resultTemplate: "{count} 文字を表示",
        featureTitle: "よく使う日本語文字を一覧からコピー",
        featureIntro: "基本・小書き仮名、濁音・半濁音、半角カナ、繰り返し記号、元号記号をまとめています。",
        cards: [["クリックでコピー", "各文字は独立したボタンで、文書、SNS、デザインツールへすぐ貼り付けられます。"], ["カテゴリとローマ字検索", "ひらがな、カタカナ、半角、記号で絞り込み、文字またはローマ字で検索できます。"], ["ブラウザー内で完結", "文字一覧とコピー操作はブラウザー内で実行され、入力内容をサーバーへ送信しません。"]],
        howTitle: "日本語文字を検索してコピーする方法",
        steps: ["ひらがな、カタカナ、半角カナ、日本語記号からカテゴリを選びます。", "文字または ka、shi などのローマ字を入力して候補を絞り込みます。", "1文字をクリックしてコピーするか、表示中の文字をまとめてコピーして貼り付けます。"],
        faqTitle: "日本語文字一覧・コピペのよくある質問",
        faqs: [
          ["コピーされるのは画像ですか、文字ですか？", "画像ではなく編集可能な Unicode 文字です。文書、SNS、表計算、Web フォームへそのまま貼り付けられます。"],
          ["全角カタカナと半角カナはどう使い分けますか？", "通常の日本語表記では全角カタカナを使います。半角カナは旧システム、文字数制限のある入力欄、互換性が必要な場面で使われるため、提出先の指定を確認してください。"],
          ["ローマ字からひらがな・カタカナを探せますか？", "はい。ka で か、カ、ｶ を探すなど、一般的な読みで検索できます。ただし文章を自動変換する日本語入力ツールではありません。"],
          ["貼り付け先で日本語記号の見た目が変わるのはなぜですか？", "表示には貼り付け先のフォントが使われます。元号記号、囲み文字、互換文字はフォントやOSによって字形が異なる場合があります。"]
        ],
      },
      ko: {
        title: "일본어 문자 복사 - 히라가나·가타카나·기호 | JianFan.app",
        description: "히라가나, 가타카나, 반각 가나, 작은 가나, 탁음과 일본어 기호를 검색하고 복사할 수 있습니다. 분류 필터와 로마자 검색을 지원합니다.",
        eyebrow: "히라가나 · 가타카나 · 일본어 기호",
        heading: "일본어 문자 찾기와 복사",
        lede: "일본어 문자를 분류별로 찾고 한 글자씩 복사하세요. 로마자 검색과 현재 결과 전체 복사도 지원합니다.",
        searchLabel: "일본어 문자 검색",
        searchPlaceholder: "문자 또는 로마자 입력: あ, ka, shi",
        all: "전체",
        categories: { hiragana: "히라가나", katakana: "가타카나", halfwidth: "반각 가나", symbols: "일본어 기호" },
        copyVisible: "현재 결과 복사",
        recentTitle: "최근 복사",
        recentEmpty: "이번 방문에서 복사한 문자가 없습니다",
        resultTemplate: "{count}개 문자 표시",
        featureTitle: "자주 쓰는 일본어 문자를 한곳에서 복사",
        featureIntro: "기본·작은 가나, 탁음·반탁음, 반각 가타카나, 반복 기호와 일본 연호 기호를 포함합니다.",
        cards: [["클릭해서 복사", "각 문자는 독립 버튼이며 문서, 소셜 게시물, 디자인 도구에 바로 붙여 넣을 수 있습니다."], ["분류와 로마자 검색", "히라가나, 가타카나, 반각, 기호를 필터링하고 문자나 로마자로 검색할 수 있습니다."], ["브라우저에서만 실행", "문자 목록과 복사 작업은 브라우저에서 처리되며 입력 내용을 서버로 보내지 않습니다."]],
        howTitle: "일본어 문자를 찾아 복사하는 방법",
        steps: ["히라가나, 가타카나, 반각 가나 또는 일본어 기호 분류를 선택합니다.", "문자나 ka, shi 같은 로마자 읽기를 입력해 목록을 좁힙니다.", "문자 하나를 눌러 복사하거나 현재 검색 결과 전체를 복사해 원하는 곳에 붙여 넣습니다."],
        faqTitle: "일본어 문자 복사 자주 묻는 질문",
        faqs: [
          ["이미지가 복사되나요, 편집 가능한 문자가 복사되나요?", "이미지가 아닌 Unicode 텍스트가 복사됩니다. 문서, 메신저, 스프레드시트와 웹 입력란에 일반 문자처럼 붙여 넣을 수 있습니다."],
          ["전각 가타카나와 반각 가타카나는 어떻게 다른가요?", "현대 일본어 문장에는 보통 전각 가타카나를 사용합니다. 반각 가타카나는 구형 시스템, 제한된 입력란과 호환성 작업에서 쓰이므로 제출처 기준을 확인하세요."],
          ["로마자로 히라가나와 가타카나를 찾을 수 있나요?", "가능합니다. ka를 검색하면 か, カ, ｶ를 함께 찾을 수 있습니다. 이 기능은 문자 검색용이며 일본어 문장 전체를 가나로 변환하지는 않습니다."],
          ["붙여 넣은 일본어 기호 모양이 달라지는 이유는 무엇인가요?", "붙여 넣는 앱과 운영체제의 글꼴로 표시되기 때문입니다. 연호 기호와 호환 문자는 환경에 따라 모양이 달라도 복사된 Unicode 문자는 동일합니다."]
        ],
      }
    }
  }
};

for (const [locale, description] of Object.entries(SEO_DESCRIPTIONS["japanese-chinese-kanji-converter"])) {
  tools["japanese-chinese-kanji-converter"].content[locale].description = description;
}

function localizedPath(locale, slug = "") {
  const prefix = locales[locale].prefix;
  return `/${prefix}${slug ? `${slug}/` : ""}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildHead(locale, slug, content) {
  const canonical = `${siteOrigin}${localizedPath(locale, slug)}`;
  const structuredName = content.structuredName ?? content.title.replace(/\s*\|\s*JianFan\.app\s*$/, "");
  const hreflangs = {
    "zh-Hans": "zh-CN",
    "zh-Hant": "zh-TW",
    en: "en",
    ja: "ja",
    ko: "ko",
    "x-default": "zh-CN"
  };
  const alternates = Object.entries(hreflangs)
    .map(([hreflang, targetLocale]) => `    <link rel="alternate" hreflang="${hreflang}" href="${siteOrigin}${localizedPath(targetLocale, slug)}" />`)
    .join("\n");
  const graph = [
      {
        "@type": "WebApplication",
        "@id": `${canonical}#webapp`,
        name: structuredName,
        url: canonical,
        description: content.description,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        inLanguage: locales[locale].lang,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        isPartOf: { "@type": "WebSite", "@id": `${siteOrigin}/#website`, name: "JianFan.app", url: `${siteOrigin}/` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: locales[locale].home, item: `${siteOrigin}${localizedPath(locale)}` },
          { "@type": "ListItem", position: 2, name: content.structuredName ?? content.heading, item: canonical }
        ]
      }
  ];
  if (content.steps?.length) {
    graph.push({
      "@type": "HowTo",
      "@id": `${canonical}#howto`,
      name: content.howTitle,
      step: content.steps.map((text, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        text
      }))
    });
  }
  if (content.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonical}#faq`,
      mainEntity: content.faqs.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer }
      }))
    });
  }
  const schema = {
    "@context": "https://schema.org",
    "@graph": graph
  };

  return `    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#07120f" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="description" content="${escapeHtml(content.description)}" />
    <title>${escapeHtml(content.title)}</title>
    <link rel="canonical" href="${canonical}" />
${alternates}
    <link rel="preconnect" href="https://cdn.jsdmirror.cn" />
    <script src="/locale-redirect.js"></script>
    <link rel="stylesheet" href="/styles.min.css" />
    <script src="/theme.js"></script>
    <script type="module" src="/japanese-tools.js"></script>
    <!-- seo-schema:start -->
    <script type="application/ld+json">
${JSON.stringify(schema, null, 2).split("\n").map((line) => `      ${line}`).join("\n")}
    </script>
    <!-- seo-schema:end -->`;
}

function buildHeader(locale) {
  const meta = locales[locale];
  const options = Object.entries(locales).map(([value, option]) =>
    `              <option value="${value}"${value === locale ? " selected" : ""}>${option.label}</option>`
  ).join("\n");
  return `    <a class="skip-nav" href="#main">${meta.skip}</a>
    <header class="site-header" aria-label="Site header">
      <a class="brand" id="homeBrand" href="${localizedPath(locale)}">
        <span class="brand-mark" aria-hidden="true">漢</span>
        <span>JianFan.app</span>
      </a>
      <nav class="top-actions" aria-label="Primary">
        <a class="nav-link" href="${localizedPath(locale)}">${meta.home}</a>
        <label class="language-picker">
          <span>${meta.language}</span>
          <select id="localeSelect" aria-label="${meta.language}">
${options}
          </select>
        </label>
      <button class="theme-toggle" id="themeToggle" type="button" aria-pressed="false"></button></nav>
    </header>`;
}

function buildHero(content, glyphs) {
  return `      <section class="tool-hero" aria-labelledby="pageTitle">
        <div>
          <p class="section-kicker">${content.eyebrow}</p>
          <h1 id="pageTitle">${content.heading}</h1>
          <p class="lede">${content.lede}</p>
        </div>
        <div class="tool-hero-glyphs" aria-hidden="true">${glyphs.map((glyph) => `<span>${glyph}</span>`).join("")}</div>
      </section>`;
}

function buildFeatureBand(locale, content, activeSlug) {
  const labels = relatedToolLabels[locale];
  const links = Object.entries(labels).filter(([slug]) => slug !== "kicker");
  const reference = content.examples?.length ? `
        <section class="kanji-reference-section" aria-labelledby="kanjiReferenceTitle">
          <h2 id="kanjiReferenceTitle">${content.examplesTitle}</h2>
          <p>${content.examplesIntro}</p>
          <div class="japanese-table-scroll">
            <table class="japanese-comparison-table kanji-reference-table" aria-label="${escapeHtml(content.examplesAria)}">
              <thead><tr><th>${content.outputJapanese}</th><th>${content.outputSimplified}</th><th>${content.outputTraditional}</th><th>${content.exampleNote}</th></tr></thead>
              <tbody>${content.examples.map(([japanese, simplified, traditional, note]) => `<tr><td lang="ja">${japanese}</td><td lang="zh-Hans">${simplified}</td><td lang="zh-Hant">${traditional}</td><td>${note}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        </section>` : "";
  const howTo = content.steps?.length ? `
        <section class="word-howto" aria-labelledby="characterCopyHowTitle">
          <h2 id="characterCopyHowTitle">${content.howTitle}</h2>
          <ol>
${content.steps.map((step) => `            <li>${step}</li>`).join("\n")}
          </ol>
        </section>` : "";
  const faqTitleId = content.steps?.length ? "characterCopyFaqTitle" : "kanjiConverterFaqTitle";
  const faq = content.faqs?.length ? `
        <section class="pinyin-faq" aria-labelledby="${faqTitleId}">
          <h2 id="${faqTitleId}">${content.faqTitle}</h2>
${content.faqs.map(([question, answer]) => `          <details><summary>${question}</summary><p>${answer}</p></details>`).join("\n")}
        </section>` : "";
  const relatedLinks = links.map(([slug, label]) => {
    const link = `<a href="${localizedPath(locale, slug)}"${slug === activeSlug ? ' aria-current="page"' : ""}${slug === "chinese-character-lookup" ? ' data-route="chinese-character-lookup"' : ""}>${label}</a>`;
    return slug === "chinese-character-lookup"
      ? `          <!-- han-character-lookup-link:start -->\n          ${link}\n          <!-- han-character-lookup-link:end -->`
      : `          ${link}`;
  }).join("\n");
  const supplementalBlocks = [reference, howTo, faq].filter(Boolean).join("");
  const supplementalBlock = supplementalBlocks ? `${supplementalBlocks}\n` : "";
  return `      <section class="seo-band standalone-info" aria-labelledby="featureTitle">
        <div class="section-heading">
          <p class="section-kicker">${labels.kicker}</p>
          <h2 id="featureTitle">${content.featureTitle}</h2>
          <p class="seo-intro">${content.featureIntro}</p>
        </div>
        <div class="seo-grid">
${content.cards.map(([title, body]) => `          <article><h3>${title}</h3><p>${body}</p></article>`).join("\n")}
        </div>
${supplementalBlock}        <nav class="landing-links" aria-label="Related tools">
${relatedLinks}
        </nav>
      </section>`;
}

function buildConverterPage(locale, slug, content) {
  const meta = locales[locale];
  const defaultSourceType = content.defaultSourceType || "japanese";
  const sourceTypes = [
    ["japanese", content.sourceJapanese],
    ["simplified", content.sourceSimplified],
    ["traditional", content.sourceTraditional]
  ];
  return `<!doctype html>
<html lang="${meta.lang}">
  <head>
${buildHead(locale, slug, content)}
  </head>
  <body data-tool-page="kanji-converter" data-page-slug="${slug}" data-locale="${locale}">
${buildHeader(locale)}
    <main id="main">
${buildHero(content, ["日", "简", "繁"])}
      <section class="standalone-tool kanji-triple-tool" aria-labelledby="toolTitle">
        <div class="standalone-tool-head">
          <div>
            <h2 id="toolTitle">${content.sourceLabel}</h2>
          </div>
          <div class="status-pill" id="toolStatus" role="status" aria-live="polite"><span class="status-dot"></span><span></span></div>
        </div>
        <div class="source-type-control" role="radiogroup" aria-label="${content.sourceLabel}">
${sourceTypes.map(([id, label]) => {
    const isActive = id === defaultSourceType;
    return `          <button type="button" data-source-type="${id}" role="radio" aria-checked="${isActive}"${isActive ? ' class="is-active"' : ""}>${label}</button>`;
  }).join("\n")}
        </div>
        <div class="triple-converter-grid">
          <section class="triple-text-panel input-variant" aria-labelledby="tripleInputTitle">
            <div class="panel-topline"><h3 id="tripleInputTitle">${content.inputTitle}</h3><span id="tripleInputCount">0</span></div>
            <textarea id="tripleInput" aria-labelledby="tripleInputTitle" spellcheck="false" placeholder="${escapeHtml(content.inputPlaceholder)}"></textarea>
            <div class="panel-actions">
              <button class="text-button" id="tripleSample" type="button" data-sample="${escapeHtml(content.sampleText)}">${content.sample}</button>
              <button class="text-button" id="tripleClear" type="button">${content.clear}</button>
              <button class="primary-action" id="tripleConvert" type="button">${content.convert}</button>
            </div>
          </section>
${[["japanese", content.outputJapanese], ["simplified", content.outputSimplified], ["traditional", content.outputTraditional]].map(([id, label]) => `          <section class="triple-text-panel output-variant ${id}" aria-labelledby="${id}OutputTitle">
            <div class="panel-topline"><h3 id="${id}OutputTitle">${label}</h3><span id="${id}OutputCount">0</span></div>
            <textarea id="${id}Output" aria-labelledby="${id}OutputTitle" readonly spellcheck="false"></textarea>
            <div class="panel-actions"><button class="text-button" type="button" data-copy-output="${id}">${content.copy}</button></div>
          </section>`).join("\n")}
        </div>
        <p class="tool-disclaimer">${content.disclaimer}</p>
        <section class="triple-comparison" aria-labelledby="tripleComparisonTitle">
          <div class="japanese-comparison-head">
            <div><p class="section-kicker">${content.comparisonKicker}</p><h3 id="tripleComparisonTitle">${content.comparisonTitle}</h3><p id="tripleComparisonSummary" class="japanese-comparison-summary" aria-live="polite"></p></div>
          </div>
          <p class="japanese-comparison-empty" id="tripleComparisonEmpty">${content.comparisonEmpty}</p>
          <div class="japanese-table-scroll" id="tripleComparisonTableWrap" hidden>
            <table class="japanese-comparison-table triple-comparison-table">
              <thead><tr><th>${content.outputJapanese}</th><th>${content.outputSimplified}</th><th>${content.outputTraditional}</th><th>${content.count}</th></tr></thead>
              <tbody id="tripleComparisonBody"></tbody>
            </table>
          </div>
        </section>
      </section>
${buildFeatureBand(locale, content, slug)}
${buildScenarioCluster(locale, "kanji")}
    </main>
    <footer class="site-footer"></footer>
  </body>
</html>`;
}

// Keep the original readings searchable alongside the localized symbol names.
const symbolLabels = {
  "iteration": ["重复符", "重複符", "Repeat", "踊り字", "반복 부호"],
  "voiced-iteration": ["浊音重复符", "濁音重複符", "Voiced repeat", "濁点付き踊り字", "탁음 반복"],
  "period": ["句号", "句號", "Period", "句点", "마침표"],
  "open-bracket": ["左引号", "左引號", "Open quote", "かぎ括弧開き", "여는 낫표"],
  "close-bracket": ["右引号", "右引號", "Close quote", "かぎ括弧閉じ", "닫는 낫표"],
  "comma": ["顿号", "頓號", "Comma", "読点", "모점"],
  "middle-dot": ["中点", "中點", "Middle dot", "中黒", "가운뎃점"],
  "long-vowel": ["长音符", "長音符", "Long vowel", "長音符", "장음 부호"],
  "voiced-mark": ["浊点", "濁點", "Dakuten", "濁点", "탁점"],
  "semi-voiced-mark": ["半浊点", "半濁點", "Handakuten", "半濁点", "반탁점"],
  "iteration-mark": ["汉字重复符", "漢字重複符", "Kanji repeat", "同の字点", "한자 반복"],
  "shime": ["截止符", "截止符", "Shime", "しめ", "시메"],
  "zero": ["零", "零", "Zero", "ゼロ", "영"],
  "katakana-iteration": ["片假名重复符", "片假名重複符", "Kana repeat", "片仮名の踊り字", "가타카나 반복"],
  "voiced-katakana-iteration": ["浊音重复符", "濁音重複符", "Voiced repeat", "濁点付き踊り字", "탁음 반복"],
  "wave-dash": ["波浪号", "波浪號", "Wave dash", "波ダッシュ", "물결표"],
  "double-corner-open": ["左双引号", "左雙引號", "Open double quote", "二重かぎ開き", "여는 겹낫표"],
  "double-corner-close": ["右双引号", "右雙引號", "Close double quote", "二重かぎ閉じ", "닫는 겹낫표"],
  "lenticular-open": ["左方头括号", "左方頭括號", "Open bracket", "隅付き開き", "여는 괄호"],
  "lenticular-close": ["右方头括号", "右方頭括號", "Close bracket", "隅付き閉じ", "닫는 괄호"],
  "postal-mark": ["邮政标记", "郵遞符號", "Postal mark", "郵便記号", "우편 기호"],
  "reference-mark": ["注释符", "註記符號", "Note", "米印", "참고 표시"],
  "ditto-mark": ["同上符", "同上符號", "Ditto", "同じく", "같음표"],
  "congratulations": ["祝贺", "祝賀", "Congrats", "祝い", "축하"],
  "secret": ["保密", "機密", "Secret", "マル秘", "비밀"],
  "reiwa": ["令和", "令和", "Reiwa", "令和", "레이와"],
  "heisei": ["平成", "平成", "Heisei", "平成", "헤이세이"],
  "showa": ["昭和", "昭和", "Shōwa", "昭和", "쇼와"],
  "taisho": ["大正", "大正", "Taishō", "大正", "다이쇼"],
  "meiji": ["明治", "明治", "Meiji", "明治", "메이지"],
  "hot-spring": ["温泉", "溫泉", "Hot spring", "温泉", "온천"],
  "shrine": ["鸟居", "鳥居", "Torii", "鳥居", "도리이"]
};

function buildCharacterButtons(locale) {
  const column = ["zh-CN", "zh-TW", "en", "ja", "ko"].indexOf(locale);
  const aliases = { "corner-open": "open-bracket", "corner-close": "close-bracket" };
  const copyWord = locales[locale].copyWord;
  return JAPANESE_CHARACTER_CATEGORIES.flatMap((category) => category.entries.map((entry) => {
    const key = aliases[entry.reading] ?? entry.reading;
    const name = escapeHtml(symbolLabels[key]?.[column] ?? entry.reading);
    return `            <button class="japanese-character-button" type="button" data-category="${category.id}" data-character="${escapeHtml(entry.character)}" data-reading="${escapeHtml(entry.reading)}" aria-label="${copyWord} ${escapeHtml(entry.character)} ${name}"><span>${escapeHtml(entry.character)}</span><small>${name}</small></button>`;
  })).join("\n");
}

function buildCharacterPage(locale, slug, content) {
  const meta = locales[locale];
  const tabs = [["all", content.all], ...Object.entries(content.categories)];
  return `<!doctype html>
<html lang="${meta.lang}">
  <head>
${buildHead(locale, slug, content)}
  </head>
  <body data-tool-page="character-copy" data-page-slug="${slug}" data-locale="${locale}">
${buildHeader(locale)}
    <main id="main">
${buildHero(content, ["あ", "ア", "㋿"])}
      <section class="standalone-tool character-copy-tool" aria-labelledby="characterToolTitle">
        <div class="standalone-tool-head">
          <div><h2 id="characterToolTitle">${content.searchLabel}</h2></div>
          <div class="status-pill" id="toolStatus" role="status" aria-live="polite"><span class="status-dot"></span><span></span></div>
        </div>
        <div class="character-search-row">
          <label><span>${content.searchLabel}</span><input id="characterSearch" type="search" autocomplete="off" placeholder="${escapeHtml(content.searchPlaceholder)}" /></label>
          <button class="text-button" id="copyVisibleCharacters" type="button">${content.copyVisible}</button>
        </div>
        <div class="character-category-tabs" role="group" aria-label="${content.searchLabel}">
${tabs.map(([id, label], index) => `          <button type="button" data-category-filter="${id}" aria-pressed="${index === 0 ? "true" : "false"}"${index === 0 ? ' class="is-active"' : ""}>${label}</button>`).join("\n")}
        </div>
        <div class="character-results-meta"><span id="characterResultCount" data-template="${escapeHtml(content.resultTemplate)}"></span></div>
        <section class="recent-characters" aria-labelledby="recentCharactersTitle">
          <h3 id="recentCharactersTitle">${content.recentTitle}</h3>
          <p id="recentCharactersEmpty">${content.recentEmpty}</p>
          <div id="recentCharacterList"></div>
        </section>
        <div class="japanese-character-grid" id="japaneseCharacterGrid">
${buildCharacterButtons(locale)}
        </div>
      </section>
${buildFeatureBand(locale, content, slug)}
    </main>
    <footer class="site-footer"></footer>
  </body>
</html>`;
}

for (const [slug, tool] of Object.entries(tools)) {
  for (const locale of Object.keys(locales)) {
    const outputDirectory = path.join(projectRoot, locales[locale].prefix, slug);
    await mkdir(outputDirectory, { recursive: true });
    const content = tool.content[locale];
    const html = slug === "japanese-chinese-kanji-converter"
      ? buildConverterPage(locale, slug, content)
      : buildCharacterPage(locale, slug, content);
    await writeFile(path.join(outputDirectory, "index.html"), await preserveToolLinks(`${html}\n`, path.join(outputDirectory, "index.html")));
  }
}

console.log("Generated 10 multilingual Japanese tool pages.");
