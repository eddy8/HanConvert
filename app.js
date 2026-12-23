import {
  CUSTOM_DICTIONARY_STORAGE_KEY,
  MAX_CUSTOM_DICTIONARY_ENTRIES,
  MAX_CUSTOM_DICTIONARY_TERM_LENGTH,
  normalizeCustomDictionaryEntries,
  prepareCustomDictionaryConversion
} from "/custom-dictionary.js";
import {
  DEFAULT_JAPANESE_PAIR_LIMIT,
  DEFAULT_JAPANESE_PREVIEW_LIMIT,
  analyzeCharacterChanges
} from "/japanese-comparison.js";
import { getConversionSample } from "/conversion-samples.js";

const CONVERSION_CHUNK_SIZE = 16000;
const CHUNK_BREAKPOINTS = ["\n", "。", "！", "？", "；", ";", ".", "!", "?"];
const MAX_INPUT_CHARACTERS = 3000000;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const SUPPORTED_CONVERSION_CONFIGS = Object.freeze([
  "s2t",
  "t2s",
  "s2tw",
  "s2twp",
  "s2hk",
  "s2hkp",
  "tw2s",
  "tw2sp",
  "hk2s",
  "hk2sp",
  "t2tw",
  "tw2t",
  "t2hk",
  "hk2t",
  "jp2t",
  "t2jp"
]);
const SUPPORTED_CONVERSION_CONFIG_SET = new Set(SUPPORTED_CONVERSION_CONFIGS);

const translations = {
  "zh-CN": {
    pageTitle: "简繁转换 - 简体转繁体 / 繁体转简体在线工具 | JianFan.app",
    pageDescription:
      "免费简繁转换在线工具，简体转繁体、繁体转简体一键完成，支持台湾正体、香港繁体和地区用词，长文本在浏览器本地处理；另有拼音、笔顺、手写查字等工具。",
    skip: "跳到主要内容",
    homeLink: "网站首页",
    languageLabel: "界面语言",
    eyebrow: "浏览器本地转换",
    title: "简繁转换：简体转繁体 / 繁体转简体",
    lede: "粘贴中文，简体和繁体可双向转换。转为繁体时，还可选择台湾正体或香港繁体。",
    workspaceKicker: "转换工作台",
    workspaceTitle: "输入、选择方向、复制结果",
    statusManual: "点击转换查看结果",
    undoClear: "撤销清空",
    copyDone: "已复制",
    statusIdle: "等待输入",
    statusLoading: "正在转换…",
    statusConverting: "正在分段转换大文本",
    statusTextTooLong: "文本太长，请分批处理",
    statusReady: "转换完成",
    statusError: "转换失败，请检查网络后重试。",
    statusCopied: "已复制结果",
    statusCopyError: "无法自动复制。已选中结果，请使用浏览器的复制功能。",
    statusDownloaded: "已下载 TXT",
    modeS2TShort: "简体 → 繁体",
    modeT2SShort: "繁体 → 简体",
    modeS2TWShort: "台湾正体",
    modeS2HKShort: "香港繁体",
    modeS2T: "简体 → 繁体",
    modeT2S: "繁体 → 简体",
    modeS2TW: "简体 → 台湾正体",
    modeS2TWP: "简体 → 台湾正体（含用词）",
    modeS2HK: "简体 → 香港繁体",
    modeS2HKP: "简体 → 香港繁体（含用词）",
    modeTW2S: "台湾正体 → 简体",
    modeTW2SP: "台湾正体 → 简体（含用词）",
    modeHK2S: "香港繁体 → 简体",
    modeHK2SP: "香港繁体 → 简体（含用词）",
    modeT2TW: "繁体 → 台湾正体",
    modeTW2T: "台湾正体 → 繁体",
    modeT2HK: "繁体 → 香港繁体",
    modeHK2T: "香港繁体 → 繁体",
    modeJP2T: "日文新字体 → 旧字体",
    modeT2JP: "旧字体 → 日文新字体",
    advancedSummary: "更多地区和专业选项",
    configLabel: "转换模式",
    autoConvert: "输入时自动转换",
    customDictionarySummary: "自定义词库",
    customDictionaryCount: "{enabled}/{total} 条启用",
    customDictionaryLocalNote: "词条只保存在当前浏览器。填写相同内容可保护品牌名和专有名词。",
    customDictionarySourceLabel: "转换前",
    customDictionaryTargetLabel: "转换后",
    customDictionarySourcePlaceholder: "例如：人工智能",
    customDictionaryTargetPlaceholder: "例如：人工智慧",
    customDictionaryAdd: "添加词条",
    customDictionaryEmpty: "还没有自定义词条",
    customDictionaryClear: "清空词库",
    customDictionaryClearConfirm: "确定清空全部自定义词条吗？",
    customDictionaryEntryEnabledLabel: "启用词条：{source}",
    customDictionaryDeleteLabel: "删除词条：{source}",
    customDictionaryRequired: "请同时填写转换前和转换后内容。",
    customDictionaryTooLong: "每项最多 {limit} 个字符。",
    customDictionaryLimit: "最多可以保存 {limit} 条词条。",
    customDictionaryAdded: "已添加词条。",
    customDictionaryUpdated: "已更新同名词条。",
    customDictionaryRemoved: "已删除词条。",
    customDictionaryCleared: "已清空词库。",
    customDictionaryStorageError: "当前浏览器无法保存词库，本次会话仍可使用。",
    japaneseComparisonKicker: "字形变化",
    japaneseComparisonTitle: "旧字体高亮与新旧字体对照",
    japaneseComparisonLegend: "高亮表示转换后发生变化的日文汉字",
    japaneseComparisonEmpty: "完成日文新字体与旧字体转换后，这里会显示高亮结果和去重后的字体对照表。",
    japaneseComparisonUnsupported: "请选择“日文新字体 → 旧字体”或“旧字体 → 日文新字体”模式查看字形变化。",
    japaneseComparisonNoChanges: "没有检测到日文新旧字体变化。",
    japaneseComparisonSummary: "共高亮 {changes} 处变化，整理出 {pairs} 组字形。",
    japaneseComparisonAlignmentLimited: "文本存在较大的长度变化，无法可靠生成逐字高亮。",
    japaneseHighlightTitle: "高亮结果",
    japaneseTableTitle: "新旧字体对照表",
    japaneseTableLabel: "日文新字体与旧字体转换对照表",
    japaneseShinjitaiHeading: "新字体",
    japaneseKyujitaiHeading: "旧字体",
    japaneseCountHeading: "出现次数",
    japanesePreviewTruncated: "高亮预览仅显示前 {limit} 个字符，完整结果仍保留在上方结果框。",
    japanesePairsTruncated: "对照表仅显示前 {limit} 组字形。",
    fileKicker: "文件转换",
    fileTitle: "上传文件并在浏览器本地提取文本",
    fileBody: "支持 TXT、CSV、DOCX、PDF、Excel 文件。内容只在当前浏览器中读取，不会上传到服务器。",
    fileDropTitle: "选择或拖入文件",
    fileDropBody: "可多选，提取后会自动填入原文区并转换",
    fileReading: "正在读取文件...",
    fileImported: "已读取 {count} 个文件，并填入原文区。",
    fileTooLarge: "{name} 超过 {limit}，请拆分后再上传。",
    textTooLong: "待转换文本超过 {limit} 个字符，请分批处理。",
    fileUnsupported: "暂不支持该文件类型：{name}",
    fileFailed: "文件读取失败：{name}",
    inputTitle: "原文",
    outputTitle: "结果",
    inputPlaceholder: "在这里粘贴或输入需要转换的中文...",
    outputPlaceholder: "转换后的文本会显示在这里",
    sample: "示例",
    clear: "清空",
    convert: "转换",
    copy: "复制",
    download: "下载 TXT",
    swapLabel: "交换输入和结果",
    featureKicker: "功能特色",
    featureTitle: "为高频文本转换设计",
    featurePrivacyTitle: "隐私更安心",
    featurePrivacyBody: "文本在浏览器里完成转换，不需要上传到服务器；转换能力基于 OpenCC 实现。",
    featureRegionTitle: "地区表达更准确",
    featureRegionBody: "常用模式放在外层，台湾、香港和日文相关选项收纳在高级区。",
    featureFlowTitle: "处理流程更顺手",
    featureFlowBody: "支持自动转换、方向切换、复制和下载，适合非技术人员连续处理文本。",
    seoKicker: "常见转换需求",
    seoTitle: "覆盖日常中文简繁体转换场景",
    seoIntro:
      "JianFan.app 可作为在线繁体字转换、在线简体字转换和中文简繁转换工具使用。常用方向直接显示在工作台，高级选项中保留台湾正体、香港繁体和地区用词转换。",
    seoCoreTitle: "核心转换",
    seoCoreBody: "适合简体转繁体、繁体转简体、简繁体转换和繁体字转换器等高频需求。",
    seoRegionTitle: "地区版本",
    seoRegionBody: "需要台湾繁体、简体转台湾正体、港澳繁体或地区词转换时，可在高级选项中选择对应模式。",
    seoUseCaseTitle: "文本场景",
    seoUseCaseBody: "可用于网页内容、社媒文案、字幕、TXT 文本，以及从 Word、PDF、Excel 复制出来的文字。",
    seoAppTitle: "简体转繁体 APP 与繁体转简体 APP",
    seoAppBody: "适合经常处理中文文本的 macOS 和 Windows 用户，安装后可从桌面直接打开，文本转换仍在本机完成。",
    linkS2T: "简体转繁体",
    linkT2S: "繁体转简体",
    linkTaiwan: "台湾繁体转换",
    linkHongKong: "香港繁体转换",
    linkFiles: "文件文本简繁转换",
    linkJapanese: "日文新旧字体转换",
    linkJapaneseChinese: "日中汉字三体转换",
    linkJapaneseCharacters: "日文字符复制",
    linkKanjiRomaji: "日文汉字转罗马字",
    linkKanjiHiragana: "汉字转平假名与振假名",
    linkJapaneseStrokeOrder: "日本汉字笔顺",
    linkJapaneseKanjiDictionary: "日本汉字字典",
    linkJapaneseHandwriting: "日文手写查字",
    linkPinyin: "汉字转拼音",
    linkStrokeOrder: "汉字笔顺查询",
    linkHandwriting: "手写汉字识别",
    linkWorksheet: "汉字练习纸",
    linkWordToTxt: "Word 转 TXT",
    linkCharacterCounter: "在线字数统计",
    privacyLink: "隐私声明"
  },
  "zh-TW": {
    pageTitle: "簡繁轉換 - 簡體轉繁體 / 繁體轉簡體線上工具 | JianFan.app",
    pageDescription:
      "免費簡繁轉換線上工具，簡體轉繁體、繁體轉簡體一鍵完成，支援台灣正體、香港繁體與地區用詞，長篇文字在瀏覽器本機處理；另有拼音、筆順、手寫查字等工具。",
    skip: "跳到主要內容",
    homeLink: "網站首頁",
    languageLabel: "介面語言",
    eyebrow: "瀏覽器本地轉換",
    title: "簡繁轉換：簡體轉繁體 / 繁體轉簡體",
    lede: "貼上中文即可繁簡互轉。簡體轉繁體時，可選用台灣正體或香港繁體。",
    workspaceKicker: "轉換工作台",
    workspaceTitle: "輸入、選擇方向、複製結果",
    statusManual: "按一下轉換即可查看結果",
    undoClear: "復原清除",
    copyDone: "已複製",
    statusIdle: "等待輸入",
    statusLoading: "轉換中…",
    statusConverting: "正在分段轉換大型文字",
    statusTextTooLong: "文字太長，請分批處理",
    statusReady: "轉換完成",
    statusError: "轉換失敗，請檢查網路後重試。",
    statusCopied: "已複製結果",
    statusCopyError: "無法自動複製。已選取結果，請使用瀏覽器的複製功能。",
    statusDownloaded: "已下載 TXT",
    modeS2TShort: "簡體 → 繁體",
    modeT2SShort: "繁體 → 簡體",
    modeS2TWShort: "臺灣正體",
    modeS2HKShort: "香港繁體",
    modeS2T: "簡體 → 繁體",
    modeT2S: "繁體 → 簡體",
    modeS2TW: "簡體 → 台灣正體",
    modeS2TWP: "簡體 → 台灣正體（含用詞）",
    modeS2HK: "簡體 → 香港繁體",
    modeS2HKP: "簡體 → 香港繁體（含用詞）",
    modeTW2S: "台灣正體 → 簡體",
    modeTW2SP: "台灣正體 → 簡體（含用詞）",
    modeHK2S: "香港繁體 → 簡體",
    modeHK2SP: "香港繁體 → 簡體（含用詞）",
    modeT2TW: "繁體 → 台灣正體",
    modeTW2T: "台灣正體 → 繁體",
    modeT2HK: "繁體 → 香港繁體",
    modeHK2T: "香港繁體 → 繁體",
    modeJP2T: "日文新字體 → 舊字體",
    modeT2JP: "舊字體 → 日文新字體",
    advancedSummary: "更多地區和專業選項",
    configLabel: "轉換模式",
    autoConvert: "輸入時自動轉換",
    customDictionarySummary: "自訂詞庫",
    customDictionaryCount: "{enabled}/{total} 條啟用",
    customDictionaryLocalNote: "詞條只會保存在目前瀏覽器。填寫相同內容可保護品牌名和專有名詞。",
    customDictionarySourceLabel: "轉換前",
    customDictionaryTargetLabel: "轉換後",
    customDictionarySourcePlaceholder: "例如：人工智能",
    customDictionaryTargetPlaceholder: "例如：人工智慧",
    customDictionaryAdd: "新增詞條",
    customDictionaryEmpty: "還沒有自訂詞條",
    customDictionaryClear: "清空詞庫",
    customDictionaryClearConfirm: "確定清空全部自訂詞條嗎？",
    customDictionaryEntryEnabledLabel: "啟用詞條：{source}",
    customDictionaryDeleteLabel: "刪除詞條：{source}",
    customDictionaryRequired: "請同時填寫轉換前和轉換後內容。",
    customDictionaryTooLong: "每項最多 {limit} 個字元。",
    customDictionaryLimit: "最多可以儲存 {limit} 條詞條。",
    customDictionaryAdded: "已新增詞條。",
    customDictionaryUpdated: "已更新同名詞條。",
    customDictionaryRemoved: "已刪除詞條。",
    customDictionaryCleared: "已清空詞庫。",
    customDictionaryStorageError: "目前瀏覽器無法儲存詞庫，本次工作階段仍可使用。",
    japaneseComparisonKicker: "字形變化",
    japaneseComparisonTitle: "舊字體高亮與新舊字體對照",
    japaneseComparisonLegend: "高亮表示轉換後發生變化的日文漢字",
    japaneseComparisonEmpty: "完成日文新字體與舊字體轉換後，這裡會顯示高亮結果和去重後的字體對照表。",
    japaneseComparisonUnsupported: "請選擇「日文新字體 → 舊字體」或「舊字體 → 日文新字體」模式查看字形變化。",
    japaneseComparisonNoChanges: "沒有偵測到日文新舊字體變化。",
    japaneseComparisonSummary: "共高亮 {changes} 處變化，整理出 {pairs} 組字形。",
    japaneseComparisonAlignmentLimited: "文字存在較大的長度變化，無法可靠產生逐字高亮。",
    japaneseHighlightTitle: "高亮結果",
    japaneseTableTitle: "新舊字體對照表",
    japaneseTableLabel: "日文新字體與舊字體轉換對照表",
    japaneseShinjitaiHeading: "新字體",
    japaneseKyujitaiHeading: "舊字體",
    japaneseCountHeading: "出現次數",
    japanesePreviewTruncated: "高亮預覽僅顯示前 {limit} 個字元，完整結果仍保留在上方結果框。",
    japanesePairsTruncated: "對照表僅顯示前 {limit} 組字形。",
    fileKicker: "文件轉換",
    fileTitle: "上傳文件並在瀏覽器本地提取文字",
    fileBody: "支援 TXT、CSV、DOCX、PDF、Excel 文件。內容只在目前瀏覽器中讀取，不會上傳到伺服器。",
    fileDropTitle: "選擇或拖入文件",
    fileDropBody: "可多選，提取後會自動填入原文區並轉換",
    fileReading: "正在讀取文件...",
    fileImported: "已讀取 {count} 個文件，並填入原文區。",
    fileTooLarge: "{name} 超過 {limit}，請拆分後再上傳。",
    textTooLong: "待轉換文字超過 {limit} 個字元，請分批處理。",
    fileUnsupported: "暫不支援此文件類型：{name}",
    fileFailed: "文件讀取失敗：{name}",
    inputTitle: "原文",
    outputTitle: "結果",
    inputPlaceholder: "在這裡貼上或輸入需要轉換的中文...",
    outputPlaceholder: "轉換後的文字會顯示在這裡",
    sample: "範例",
    clear: "清空",
    convert: "轉換",
    copy: "複製",
    download: "下載 TXT",
    swapLabel: "交換輸入和結果",
    featureKicker: "功能特色",
    featureTitle: "為高頻文字轉換設計",
    featurePrivacyTitle: "隱私更安心",
    featurePrivacyBody: "文字在瀏覽器裡完成轉換，不需要上傳到伺服器；轉換能力基於 OpenCC 實現。",
    featureRegionTitle: "地區表達更準確",
    featureRegionBody: "常用模式放在外層，台灣、香港和日文相關選項收納在進階區。",
    featureFlowTitle: "處理流程更順手",
    featureFlowBody: "支援自動轉換、方向切換、複製和下載，適合非技術人員連續處理文字。",
    seoKicker: "常見轉換需求",
    seoTitle: "覆蓋日常中文簡繁體轉換場景",
    seoIntro:
      "JianFan.app 可處理簡體轉繁體、繁體轉簡體和正體中文轉換。常用方向直接顯示在工作台，進階選項保留台灣正體、香港繁體和地區用詞轉換。",
    seoCoreTitle: "核心轉換",
    seoCoreBody: "適合簡體轉繁體、繁體轉簡體、簡繁體轉換和繁體字轉換器等高頻需求。",
    seoRegionTitle: "地區版本",
    seoRegionBody: "需要台灣繁體、簡體轉台灣正體、港澳繁體或地區詞轉換時，可在進階選項中選擇對應模式。",
    seoUseCaseTitle: "文字場景",
    seoUseCaseBody: "可用於網頁內容、社群文案、字幕、TXT 文字，以及從 Word、PDF、Excel 複製出來的文字。",
    seoAppTitle: "簡體轉繁體 APP 與繁體轉簡體 APP",
    seoAppBody: "適合經常處理中文文字的 macOS 與 Windows 使用者，安裝後可直接從桌面開啟，文字轉換仍在本機完成。",
    linkS2T: "簡體轉繁體",
    linkT2S: "繁體轉簡體",
    linkTaiwan: "台灣繁體轉換",
    linkHongKong: "香港繁體轉換",
    linkFiles: "文件文字簡繁轉換",
    linkJapanese: "日文新舊字體轉換",
    linkJapaneseChinese: "日中漢字三體轉換",
    linkJapaneseCharacters: "日文字元複製",
    linkKanjiRomaji: "日文漢字轉羅馬字",
    linkKanjiHiragana: "漢字轉平假名與振假名",
    linkJapaneseStrokeOrder: "日本漢字筆順",
    linkJapaneseKanjiDictionary: "日本漢字字典",
    linkJapaneseHandwriting: "日文手寫查字",
    linkPinyin: "漢字轉拼音",
    linkStrokeOrder: "漢字筆順查詢",
    linkHandwriting: "手寫漢字辨識",
    linkWorksheet: "國字練習紙",
    linkWordToTxt: "DOCX 轉 TXT",
    linkCharacterCounter: "線上字數統計",
    privacyLink: "隱私聲明"
  },
  en: {
    pageTitle: "Simplified to Traditional Chinese Converter | JianFan.app",
    pageDescription:
      "JianFan.app converts Simplified and Traditional Chinese with Taiwan and Hong Kong variants, plus Pinyin, stroke order, lookup, worksheet and recognition tools.",
    skip: "Skip to main content",
    homeLink: "Home",
    languageLabel: "Language",
    eyebrow: "Local browser conversion",
    title: "Simplified to Traditional Chinese Converter",
    lede: "Convert between Simplified and Traditional Chinese. For Traditional Chinese, choose the standard, Taiwan, or Hong Kong variant.",
    workspaceKicker: "Conversion workspace",
    workspaceTitle: "Input, choose a direction, copy the result",
    statusManual: "Select Convert to see the result",
    undoClear: "Undo clear",
    copyDone: "Copied",
    statusIdle: "Waiting for text",
    statusLoading: "Converting…",
    statusConverting: "Converting large text in chunks",
    statusTextTooLong: "Text is too long. Please split it into batches.",
    statusReady: "Converted",
    statusError: "Conversion failed. Check your connection and try again.",
    statusCopied: "Result copied",
    statusCopyError: "Could not copy automatically. The result is selected; use your browser’s Copy command.",
    statusDownloaded: "TXT downloaded",
    modeS2TShort: "To traditional",
    modeT2SShort: "To simplified",
    modeS2TWShort: "To Taiwan",
    modeS2HKShort: "To Hong Kong",
    modeS2T: "Simplified → Traditional",
    modeT2S: "Traditional → Simplified",
    modeS2TW: "Simplified → Taiwan",
    modeS2TWP: "Simplified → Taiwan phrases",
    modeS2HK: "Simplified → Hong Kong",
    modeS2HKP: "Simplified → Hong Kong phrases",
    modeTW2S: "Taiwan → Simplified",
    modeTW2SP: "Taiwan → Simplified phrases",
    modeHK2S: "Hong Kong → Simplified",
    modeHK2SP: "Hong Kong → Simplified phrases",
    modeT2TW: "Traditional → Taiwan",
    modeTW2T: "Taiwan → Traditional",
    modeT2HK: "Traditional → Hong Kong",
    modeHK2T: "Hong Kong → Traditional",
    modeJP2T: "Japanese Shinjitai → Kyujitai",
    modeT2JP: "Kyujitai → Japanese Shinjitai",
    advancedSummary: "More regional and specialist options",
    configLabel: "Conversion mode",
    autoConvert: "Convert while typing",
    customDictionarySummary: "Custom dictionary",
    customDictionaryCount: "{enabled}/{total} enabled",
    customDictionaryLocalNote: "Entries stay in this browser. Use identical text to protect brand names and proper nouns.",
    customDictionarySourceLabel: "Before conversion",
    customDictionaryTargetLabel: "After conversion",
    customDictionarySourcePlaceholder: "Example: 软件",
    customDictionaryTargetPlaceholder: "Example: 軟體",
    customDictionaryAdd: "Add entry",
    customDictionaryEmpty: "No custom entries yet",
    customDictionaryClear: "Clear dictionary",
    customDictionaryClearConfirm: "Clear all custom dictionary entries?",
    customDictionaryEntryEnabledLabel: "Enable entry: {source}",
    customDictionaryDeleteLabel: "Delete entry: {source}",
    customDictionaryRequired: "Enter both the before and after text.",
    customDictionaryTooLong: "Each term can contain up to {limit} characters.",
    customDictionaryLimit: "You can save up to {limit} entries.",
    customDictionaryAdded: "Entry added.",
    customDictionaryUpdated: "Matching entry updated.",
    customDictionaryRemoved: "Entry deleted.",
    customDictionaryCleared: "Dictionary cleared.",
    customDictionaryStorageError: "This browser cannot save the dictionary. It remains available for this session.",
    japaneseComparisonKicker: "Glyph changes",
    japaneseComparisonTitle: "Highlighted Kyujitai changes and comparison",
    japaneseComparisonLegend: "Highlight marks Japanese kanji changed by the conversion",
    japaneseComparisonEmpty: "Convert between Shinjitai and Kyujitai to see a highlighted result and a deduplicated glyph comparison table.",
    japaneseComparisonUnsupported: "Choose Japanese Shinjitai → Kyujitai or Kyujitai → Japanese Shinjitai to inspect glyph changes.",
    japaneseComparisonNoChanges: "No Shinjitai or Kyujitai changes were detected.",
    japaneseComparisonSummary: "Highlighted {changes} changed characters across {pairs} unique glyph pairs.",
    japaneseComparisonAlignmentLimited: "Large length changes prevent reliable character-by-character highlighting.",
    japaneseHighlightTitle: "Highlighted result",
    japaneseTableTitle: "Shinjitai and Kyujitai comparison",
    japaneseTableLabel: "Japanese Shinjitai and Kyujitai conversion comparison",
    japaneseShinjitaiHeading: "Shinjitai",
    japaneseKyujitaiHeading: "Kyujitai",
    japaneseCountHeading: "Occurrences",
    japanesePreviewTruncated: "The highlight preview shows the first {limit} characters. The complete result remains in the result field above.",
    japanesePairsTruncated: "The comparison table shows the first {limit} glyph pairs.",
    fileKicker: "File conversion",
    fileTitle: "Upload files and extract text locally in your browser",
    fileBody: "Supports TXT, CSV, DOCX, PDF, and Excel files. Content is read only in this browser and is not uploaded.",
    fileDropTitle: "Choose or drop files",
    fileDropBody: "Multiple files are supported and will be converted after text extraction",
    fileReading: "Reading files...",
    fileImported: "Read {count} file(s) and placed the text in the original field.",
    fileTooLarge: "{name} is larger than {limit}. Please split it before uploading.",
    textTooLong: "The text exceeds {limit} characters. Please split it into batches.",
    fileUnsupported: "Unsupported file type: {name}",
    fileFailed: "Could not read file: {name}",
    inputTitle: "Original",
    outputTitle: "Result",
    inputPlaceholder: "Paste or type Chinese text here...",
    outputPlaceholder: "Converted text appears here",
    sample: "Sample",
    clear: "Clear",
    convert: "Convert",
    copy: "Copy",
    download: "Download TXT",
    swapLabel: "Swap input and result",
    featureKicker: "Features",
    featureTitle: "Designed for frequent text conversion",
    featurePrivacyTitle: "More privacy by default",
    featurePrivacyBody: "Text is converted in the browser without uploading it to a server; the conversion engine is built with OpenCC.",
    featureRegionTitle: "More accurate regional wording",
    featureRegionBody: "Common modes stay visible, while Taiwan, Hong Kong, and Japanese options sit in the advanced area.",
    featureFlowTitle: "Smoother text workflow",
    featureFlowBody: "Auto conversion, swapping, copy, and download support repeated text work for non-technical users.",
    seoKicker: "Common conversion needs",
    seoTitle: "Built for everyday Chinese character conversion",
    seoIntro:
      "Convert Chinese traditional to simplified online, or convert simplified text to traditional characters. Choose Taiwan or Hong Kong wording, then copy or download the result.",
    seoCoreTitle: "Core conversion",
    seoCoreBody: "Convert Simplified Chinese to Traditional Chinese, Traditional Chinese to Simplified Chinese, or handle two-way Chinese character conversion.",
    seoRegionTitle: "Regional variants",
    seoRegionBody: "Choose Taiwan Traditional, Hong Kong Traditional, and phrase-level regional wording from the advanced options.",
    seoUseCaseTitle: "Text workflows",
    seoUseCaseBody: "Use it for web content, social posts, subtitles, TXT text, or text copied from Word, PDF, and Excel files.",
    seoAppTitle: "Simplified and Traditional Chinese converter app",
    seoAppBody: "For frequent use on macOS and Windows, the JianFan desktop app opens directly from your computer and keeps text conversion on your device.",
    linkS2T: "Simplified to Traditional",
    linkT2S: "Traditional to Simplified",
    linkTaiwan: "Taiwan Traditional converter",
    linkHongKong: "Hong Kong Traditional converter",
    linkFiles: "Document text converter",
    linkJapanese: "Japanese kanji converter",
    linkJapaneseChinese: "Japanese and Chinese Kanji",
    linkJapaneseCharacters: "Japanese character copy",
    linkKanjiRomaji: "Kanji to Romaji",
    linkKanjiHiragana: "Kanji to Hiragana & Furigana",
    linkJapaneseStrokeOrder: "Japanese Kanji stroke order",
    linkJapaneseKanjiDictionary: "Japanese Kanji dictionary",
    linkJapaneseHandwriting: "Japanese handwriting lookup",
    linkPinyin: "Chinese to Pinyin",
    linkStrokeOrder: "Chinese stroke order",
    linkHandwriting: "Chinese handwriting recognition",
    linkWorksheet: "Chinese worksheet generator",
    linkWordToTxt: "Word to text",
    linkCharacterCounter: "CJK character counter",
    privacyLink: "Privacy Statement"
  },
  ja: {
    pageTitle: "簡体字 繁体字 変換ツール | JianFan.app",
    pageDescription:
      "簡体字と繁体字をワンクリックで相互変換できる無料ツール。台湾・香港の表記にも対応し、ブラウザー内で処理します。ピンイン、手書き漢字検索、書き順などの漢字ツールも揃っています。",
    skip: "メインコンテンツへ移動",
    homeLink: "ホーム",
    languageLabel: "表示言語",
    eyebrow: "ブラウザー内で変換",
    title: "簡体字 繁体字 変換ツール",
    lede: "中国語の簡体字と繁体字を相互に変換できます。繁体字に変換する際は、台湾・香港の字体も選べます。",
    workspaceKicker: "変換ワークスペース",
    workspaceTitle: "入力、方向選択、結果コピー",
    statusManual: "変換ボタンを押してください",
    undoClear: "元に戻す",
    copyDone: "コピー済み",
    statusIdle: "入力待ち",
    statusLoading: "変換中…",
    statusConverting: "大きなテキストを分割して変換中",
    statusTextTooLong: "テキストが長すぎます。分割して処理してください。",
    statusReady: "変換しました",
    statusError: "変換できませんでした。接続を確認して再試行してください。",
    statusCopied: "結果をコピーしました",
    statusCopyError: "自動でコピーできませんでした。選択された結果をブラウザーのコピー機能でコピーしてください。",
    statusDownloaded: "TXT をダウンロードしました",
    modeS2TShort: "簡体 → 繁体",
    modeT2SShort: "繁体 → 簡体",
    modeS2TWShort: "台湾繁体字",
    modeS2HKShort: "香港繁体字",
    modeS2T: "簡体字 → 繁体字",
    modeT2S: "繁体字 → 簡体字",
    modeS2TW: "簡体字 → 台湾繁体字",
    modeS2TWP: "簡体字 → 台湾用語込み",
    modeS2HK: "簡体字 → 香港繁体字",
    modeS2HKP: "簡体字 → 香港用語込み",
    modeTW2S: "台湾繁体字 → 簡体字",
    modeTW2SP: "台湾繁体字 → 簡体字（用語込み）",
    modeHK2S: "香港繁体字 → 簡体字",
    modeHK2SP: "香港繁体字 → 簡体字（用語込み）",
    modeT2TW: "繁体字 → 台湾繁体字",
    modeTW2T: "台湾繁体字 → 繁体字",
    modeT2HK: "繁体字 → 香港繁体字",
    modeHK2T: "香港繁体字 → 繁体字",
    modeJP2T: "日本語新字体 → 旧字体",
    modeT2JP: "旧字体 → 日本語新字体",
    advancedSummary: "地域別・専門オプション",
    configLabel: "変換モード",
    autoConvert: "入力中に自動変換",
    customDictionarySummary: "カスタム辞書",
    customDictionaryCount: "{enabled}/{total} 件有効",
    customDictionaryLocalNote: "登録内容はこのブラウザーだけに保存されます。同じ文字を指定すると固有名詞を保護できます。",
    customDictionarySourceLabel: "変換前",
    customDictionaryTargetLabel: "変換後",
    customDictionarySourcePlaceholder: "例：软件",
    customDictionaryTargetPlaceholder: "例：軟體",
    customDictionaryAdd: "語句を追加",
    customDictionaryEmpty: "カスタム語句はまだありません",
    customDictionaryClear: "辞書を消去",
    customDictionaryClearConfirm: "カスタム辞書をすべて消去しますか？",
    customDictionaryEntryEnabledLabel: "語句を有効化：{source}",
    customDictionaryDeleteLabel: "語句を削除：{source}",
    customDictionaryRequired: "変換前と変換後の両方を入力してください。",
    customDictionaryTooLong: "各項目は最大 {limit} 文字です。",
    customDictionaryLimit: "最大 {limit} 件まで保存できます。",
    customDictionaryAdded: "語句を追加しました。",
    customDictionaryUpdated: "同じ語句を更新しました。",
    customDictionaryRemoved: "語句を削除しました。",
    customDictionaryCleared: "辞書を消去しました。",
    customDictionaryStorageError: "このブラウザーでは辞書を保存できません。このセッションでは引き続き利用できます。",
    japaneseComparisonKicker: "字形の変更",
    japaneseComparisonTitle: "旧字体のハイライトと新旧字体の比較",
    japaneseComparisonLegend: "変換された日本語の漢字をハイライト表示",
    japaneseComparisonEmpty: "新字体と旧字体を変換すると、変更箇所のハイライトと重複を除いた字形比較表が表示されます。",
    japaneseComparisonUnsupported: "「日本語新字体 → 旧字体」または「旧字体 → 日本語新字体」を選択すると字形の変更を確認できます。",
    japaneseComparisonNoChanges: "新字体と旧字体の変更は検出されませんでした。",
    japaneseComparisonSummary: "{changes} 箇所をハイライトし、{pairs} 組の字形を比較します。",
    japaneseComparisonAlignmentLimited: "文字数が大きく変化したため、文字単位のハイライトを正確に生成できません。",
    japaneseHighlightTitle: "ハイライト結果",
    japaneseTableTitle: "新字体・旧字体の比較表",
    japaneseTableLabel: "日本語の新字体と旧字体の変換比較表",
    japaneseShinjitaiHeading: "新字体",
    japaneseKyujitaiHeading: "旧字体",
    japaneseCountHeading: "出現回数",
    japanesePreviewTruncated: "ハイライトは先頭 {limit} 文字まで表示します。完全な結果は上の結果欄に保持されています。",
    japanesePairsTruncated: "比較表は先頭 {limit} 組まで表示します。",
    fileKicker: "ファイル変換",
    fileTitle: "ブラウザー内でファイルからテキストを抽出",
    fileBody: "TXT、CSV、DOCX、PDF、Excel ファイルに対応します。内容はこのブラウザー内でのみ読み取られ、サーバーへ送信されません。",
    fileDropTitle: "ファイルを選択またはドロップ",
    fileDropBody: "複数選択できます。抽出後、自動で原文欄に入り変換されます",
    fileReading: "ファイルを読み込み中...",
    fileImported: "{count} 個のファイルを読み込み、原文欄に入力しました。",
    fileTooLarge: "{name} は {limit} を超えています。分割してからアップロードしてください。",
    textTooLong: "変換対象のテキストが {limit} 文字を超えています。分割して処理してください。",
    fileUnsupported: "未対応のファイル形式です：{name}",
    fileFailed: "ファイルを読み込めません：{name}",
    inputTitle: "原文",
    outputTitle: "結果",
    inputPlaceholder: "変換したい中国語テキストを貼り付けるか入力してください...",
    outputPlaceholder: "変換結果がここに表示されます",
    sample: "サンプル",
    clear: "クリア",
    convert: "変換",
    copy: "コピー",
    download: "TXT を保存",
    swapLabel: "入力と結果を入れ替える",
    featureKicker: "機能",
    featureTitle: "頻繁なテキスト変換に最適化",
    featurePrivacyTitle: "プライバシーに配慮",
    featurePrivacyBody: "テキストはブラウザー内で変換され、サーバーへアップロードされません。変換機能は OpenCC を基にしています。",
    featureRegionTitle: "地域別表現に対応",
    featureRegionBody: "よく使うモードは表に出し、台湾・香港・日本語関連は詳細エリアにまとめています。",
    featureFlowTitle: "スムーズな作業フロー",
    featureFlowBody: "自動変換、方向切替、コピー、ダウンロードにより、非技術者でも連続作業しやすくなっています。",
    seoKicker: "よく使う変換",
    seoTitle: "中国語の簡体字・繁体字変換に対応",
    seoIntro:
      "JianFan.app は「簡体字 繁体字 変換」「繁体字 簡体字 変換」「中国語 簡体字 繁体字 変換」「簡体字 繁体字 変換 ツール」の用途に対応します。",
    seoCoreTitle: "基本変換",
    seoCoreBody: "簡体字から繁体字、繁体字から簡体字への相互変換をすばやく処理できます。",
    seoRegionTitle: "地域別表記",
    seoRegionBody: "台湾 繁体字 変換、香港 繁体字 変換、日本語新字体と旧字体の変換も詳細オプションから選べます。",
    seoUseCaseTitle: "テキスト作業",
    seoUseCaseBody: "Web コンテンツ、SNS 投稿、字幕、TXT、Word、PDF、Excel からコピーしたテキストに利用できます。",
    seoAppTitle: "中国語の簡体字・繁体字変換アプリ",
    seoAppBody: "macOS と Windows で中国語テキストを頻繁に変換する方向けのデスクトップアプリです。変換処理は端末内で行われます。",
    linkS2T: "簡体字から繁体字",
    linkT2S: "繁体字から簡体字",
    linkTaiwan: "台湾 繁体字 変換",
    linkHongKong: "香港 繁体字 変換",
    linkFiles: "文書テキスト変換",
    linkJapanese: "旧字体 新字体 変換",
    linkJapaneseChinese: "日本語漢字・簡体字・繁体字変換",
    linkJapaneseCharacters: "日本語文字コピー",
    linkKanjiRomaji: "漢字・ローマ字変換",
    linkKanjiHiragana: "漢字をひらがな・ふりがなに変換",
    linkJapaneseStrokeOrder: "漢字の書き順・筆順",
    linkJapaneseKanjiDictionary: "漢字検索・漢字辞典",
    linkJapaneseHandwriting: "手書き漢字検索",
    linkPinyin: "中国語ピンイン変換",
    linkStrokeOrder: "中国語漢字の筆順",
    linkHandwriting: "漢字手書き検索",
    linkWorksheet: "漢字練習プリント",
    linkWordToTxt: "Word TXT 変換",
    linkCharacterCounter: "文字数カウント",
    privacyLink: "プライバシー声明"
  },
  ko: {
    pageTitle: "간체 번체 변환기 - 중국어 번체 간체 변환 | JianFan.app",
    pageDescription:
      "중국어 간체와 번체를 한 번에 바꾸는 무료 변환기입니다. 대만·홍콩 번체를 지원하고 브라우저에서 처리하며, 병음, 필순, 손글씨 한자 찾기도 제공합니다.",
    skip: "본문으로 건너뛰기",
    homeLink: "홈",
    languageLabel: "인터페이스 언어",
    eyebrow: "브라우저 로컬 변환",
    title: "간체 번체 변환기",
    lede: "중국어 간체와 번체를 양방향으로 변환할 수 있습니다. 번체로 바꿀 때는 대만식과 홍콩식 표기도 선택할 수 있습니다.",
    workspaceKicker: "변환 작업대",
    workspaceTitle: "입력, 방향 선택, 결과 복사",
    statusManual: "변환 버튼을 눌러 주세요",
    undoClear: "지우기 취소",
    copyDone: "복사됨",
    statusIdle: "입력 대기 중",
    statusLoading: "변환 중…",
    statusConverting: "큰 텍스트를 나누어 변환하는 중",
    statusTextTooLong: "텍스트가 너무 깁니다. 나누어 처리하세요.",
    statusReady: "변환 완료",
    statusError: "변환하지 못했습니다. 네트워크 연결을 확인하고 다시 시도하세요.",
    statusCopied: "결과를 복사했습니다",
    statusCopyError: "자동으로 복사하지 못했습니다. 선택된 결과를 브라우저의 복사 기능으로 복사하세요.",
    statusDownloaded: "TXT를 다운로드했습니다",
    modeS2TShort: "간체 → 번체",
    modeT2SShort: "번체 → 간체",
    modeS2TWShort: "대만 번체",
    modeS2HKShort: "홍콩 번체",
    modeS2T: "간체 → 번체",
    modeT2S: "번체 → 간체",
    modeS2TW: "간체 → 대만 정체",
    modeS2TWP: "간체 → 대만 용어 포함",
    modeS2HK: "간체 → 홍콩 번체",
    modeS2HKP: "간체 → 홍콩 용어 포함",
    modeTW2S: "대만 정체 → 간체",
    modeTW2SP: "대만 정체 → 간체 용어 포함",
    modeHK2S: "홍콩 번체 → 간체",
    modeHK2SP: "홍콩 번체 → 간체 용어 포함",
    modeT2TW: "번체 → 대만 정체",
    modeTW2T: "대만 정체 → 번체",
    modeT2HK: "번체 → 홍콩 번체",
    modeHK2T: "홍콩 번체 → 번체",
    modeJP2T: "일본 신자체 → 구자체",
    modeT2JP: "구자체 → 일본 신자체",
    advancedSummary: "지역 및 전문 옵션 더 보기",
    configLabel: "변환 모드",
    autoConvert: "입력 중 자동 변환",
    customDictionarySummary: "사용자 사전",
    customDictionaryCount: "{enabled}/{total}개 사용",
    customDictionaryLocalNote: "항목은 이 브라우저에만 저장됩니다. 같은 내용을 입력하면 브랜드명과 고유명사를 보호할 수 있습니다.",
    customDictionarySourceLabel: "변환 전",
    customDictionaryTargetLabel: "변환 후",
    customDictionarySourcePlaceholder: "예: 软件",
    customDictionaryTargetPlaceholder: "예: 軟體",
    customDictionaryAdd: "항목 추가",
    customDictionaryEmpty: "사용자 사전 항목이 없습니다",
    customDictionaryClear: "사전 비우기",
    customDictionaryClearConfirm: "사용자 사전의 모든 항목을 삭제할까요?",
    customDictionaryEntryEnabledLabel: "항목 사용: {source}",
    customDictionaryDeleteLabel: "항목 삭제: {source}",
    customDictionaryRequired: "변환 전과 변환 후 내용을 모두 입력하세요.",
    customDictionaryTooLong: "각 항목은 최대 {limit}자까지 입력할 수 있습니다.",
    customDictionaryLimit: "최대 {limit}개 항목을 저장할 수 있습니다.",
    customDictionaryAdded: "항목을 추가했습니다.",
    customDictionaryUpdated: "같은 항목을 업데이트했습니다.",
    customDictionaryRemoved: "항목을 삭제했습니다.",
    customDictionaryCleared: "사전을 비웠습니다.",
    customDictionaryStorageError: "이 브라우저에는 사전을 저장할 수 없습니다. 현재 세션에서는 계속 사용할 수 있습니다.",
    japaneseComparisonKicker: "글자 모양 변경",
    japaneseComparisonTitle: "구자체 강조 표시와 신구자체 대조",
    japaneseComparisonLegend: "변환으로 달라진 일본 한자를 강조 표시",
    japaneseComparisonEmpty: "일본 신자체와 구자체를 변환하면 변경 부분 강조 결과와 중복을 제거한 글자 대조표가 표시됩니다.",
    japaneseComparisonUnsupported: "일본 신자체 → 구자체 또는 구자체 → 일본 신자체 모드를 선택해 글자 변화를 확인하세요.",
    japaneseComparisonNoChanges: "일본 신자체와 구자체의 변화가 감지되지 않았습니다.",
    japaneseComparisonSummary: "{changes}곳을 강조하고 {pairs}개 글자 쌍을 정리했습니다.",
    japaneseComparisonAlignmentLimited: "텍스트 길이가 크게 달라져 글자별 강조 표시를 정확하게 만들 수 없습니다.",
    japaneseHighlightTitle: "강조 결과",
    japaneseTableTitle: "신자체·구자체 대조표",
    japaneseTableLabel: "일본 신자체와 구자체 변환 대조표",
    japaneseShinjitaiHeading: "신자체",
    japaneseKyujitaiHeading: "구자체",
    japaneseCountHeading: "등장 횟수",
    japanesePreviewTruncated: "강조 미리보기는 처음 {limit}자만 표시합니다. 전체 결과는 위 결과 영역에 유지됩니다.",
    japanesePairsTruncated: "대조표는 처음 {limit}개 글자 쌍만 표시합니다.",
    fileKicker: "파일 변환",
    fileTitle: "브라우저에서 파일 텍스트 추출",
    fileBody: "TXT, CSV, DOCX, PDF, Excel 파일을 지원합니다. 내용은 이 브라우저 안에서만 읽고 서버로 업로드하지 않습니다.",
    fileDropTitle: "파일 선택 또는 드롭",
    fileDropBody: "여러 파일을 선택할 수 있으며 추출 후 자동으로 원문 영역에 입력됩니다",
    fileReading: "파일을 읽는 중...",
    fileImported: "{count}개 파일을 읽고 원문 영역에 입력했습니다.",
    fileTooLarge: "{name} 파일이 {limit}보다 큽니다. 나누어 업로드하세요.",
    textTooLong: "변환할 텍스트가 {limit}자를 초과합니다. 나누어 처리하세요.",
    fileUnsupported: "지원하지 않는 파일 형식: {name}",
    fileFailed: "파일을 읽지 못했습니다: {name}",
    inputTitle: "원문",
    outputTitle: "결과",
    inputPlaceholder: "변환할 중국어 텍스트를 붙여 넣거나 입력하세요...",
    outputPlaceholder: "변환된 텍스트가 여기에 표시됩니다",
    sample: "예시",
    clear: "지우기",
    convert: "변환",
    copy: "복사",
    download: "TXT 다운로드",
    swapLabel: "입력과 결과 바꾸기",
    featureKicker: "기능",
    featureTitle: "반복 텍스트 변환에 최적화",
    featurePrivacyTitle: "더 안심되는 개인정보 보호",
    featurePrivacyBody: "텍스트는 브라우저 안에서 변환되며 서버로 업로드되지 않습니다. 변환 기능은 OpenCC를 기반으로 합니다.",
    featureRegionTitle: "더 정확한 지역별 표현",
    featureRegionBody: "자주 쓰는 모드는 바깥에 두고, 대만·홍콩·일본어 관련 옵션은 고급 영역에 정리했습니다.",
    featureFlowTitle: "더 매끄러운 작업 흐름",
    featureFlowBody: "자동 변환, 방향 전환, 복사, 다운로드로 비기술 사용자도 반복 작업을 쉽게 할 수 있습니다.",
    seoKicker: "자주 쓰는 변환",
    seoTitle: "중국어 간체·번체 변환에 최적화",
    seoIntro:
      "중국어 간체자를 번체자로 바꾸거나 번체를 간체로 변환하세요. 대만·홍콩 표기와 지역 용어를 선택하고 결과를 복사하거나 TXT로 저장할 수 있습니다.",
    seoCoreTitle: "기본 변환",
    seoCoreBody: "간체를 번체로, 번체를 간체로 빠르게 바꾸고 중국어 글자 변환 작업을 반복 처리할 수 있습니다.",
    seoRegionTitle: "지역별 번체",
    seoRegionBody: "대만 번체 변환, 홍콩 번체 변환, 지역 표현 변환은 고급 옵션에서 선택할 수 있습니다.",
    seoUseCaseTitle: "텍스트 작업",
    seoUseCaseBody: "웹 콘텐츠, 소셜 게시물, 자막, TXT, Word, PDF, Excel에서 복사한 텍스트에 사용할 수 있습니다.",
    seoAppTitle: "중국어 간체·번체 변환 앱",
    seoAppBody: "macOS와 Windows에서 중국어 텍스트를 자주 변환하는 사용자를 위한 데스크톱 앱이며 변환은 기기에서 처리됩니다.",
    linkS2T: "간체를 번체로",
    linkT2S: "번체를 간체로",
    linkTaiwan: "대만 번체 변환",
    linkHongKong: "홍콩 번체 변환",
    linkFiles: "문서 텍스트 변환",
    linkJapanese: "일본 신자체 구자체 변환",
    linkJapaneseChinese: "일본·중국 한자 변환",
    linkJapaneseCharacters: "일본어 문자 복사",
    linkKanjiRomaji: "일본어 한자 로마자 변환",
    linkKanjiHiragana: "한자를 히라가나·후리가나로",
    linkJapaneseStrokeOrder: "일본 한자 필순",
    linkJapaneseKanjiDictionary: "일본 한자 사전",
    linkJapaneseHandwriting: "일본 한자 손글씨 검색",
    linkPinyin: "중국어 병음 변환",
    linkStrokeOrder: "중국어 한자 필순",
    linkHandwriting: "한자 필기 인식",
    linkWorksheet: "한자 쓰기 연습장",
    linkWordToTxt: "DOCX TXT 변환",
    linkCharacterCounter: "글자수 세기",
    privacyLink: "개인정보 보호 안내"
  }
};

const landingPages = {
  "simplified-to-traditional": {
    defaultConfig: "s2t",
    content: {
      "zh-CN": {
        pageTitle: "简体转繁体 - 在线简体字转繁体字转换器 | JianFan.app",
        pageDescription: "在线将简体中文转换为繁体中文，支持通用繁体、台湾正体、香港繁体与地区用词。文本在浏览器本地处理，转换能力基于 OpenCC。",
        eyebrow: "简体字转繁体字",
        title: "简体转繁体在线转换",
        lede: "粘贴简体中文即可转换为繁体中文。本页默认选择简体转繁体，也可进一步切换到台湾正体、香港繁体和地区用词模式。",
        featureTitle: "适合日常发布的简体转繁体流程",
        featureRegionTitle: "多种繁体标准",
        featureRegionBody: "除通用繁体外，还可选择台湾正体、香港繁体以及包含地区用词的转换模式。",
        seoKicker: "简体转繁体",
        seoTitle: "在线简体字转繁体字转换器",
        seoIntro: "这个页面面向简体转繁体、简体字转繁体字、简体中文转繁体中文等高频需求。输入内容后即可获得繁体结果，适合文章、字幕、社媒文案、产品说明与日常沟通。",
        seoCoreTitle: "默认简体转繁体",
        seoCoreBody: "打开页面即选择通用简体转繁体模式，粘贴内容后可以直接转换和复制。",
        seoRegionTitle: "台湾与香港繁体",
        seoRegionBody: "面向特定地区发布时，可切换为台湾正体或香港繁体，并按需处理地区用词。",
        seoUseCaseTitle: "浏览器本地处理",
        seoUseCaseBody: "文字不需要上传到服务器；品牌名、专有名词和正式文本仍建议在发布前人工校对。"
      },
      "zh-TW": {
        pageTitle: "簡體轉繁體 - 線上簡體字轉繁體字轉換器 | JianFan.app",
        pageDescription: "線上將簡體中文轉換為繁體中文，支援通用繁體、台灣正體、香港繁體與地區用詞，文字在瀏覽器本機處理。",
        eyebrow: "簡體字轉繁體字",
        title: "簡體轉繁體線上轉換",
        lede: "貼上簡體中文即可轉換為繁體中文。本頁預設選擇簡體轉繁體，也可切換至台灣正體、香港繁體和地區用詞模式。",
        featureTitle: "適合日常發布的簡體轉繁體流程",
        featureRegionTitle: "多種繁體標準",
        featureRegionBody: "除通用繁體外，還可選擇台灣正體、香港繁體以及包含地區用詞的轉換模式。",
        seoKicker: "簡體轉繁體",
        seoTitle: "線上簡體字轉繁體字轉換器",
        seoIntro: "適合簡體轉繁體、簡體字轉繁體字與中文內容在地化。可用於文章、字幕、社群文案、產品說明與日常溝通。",
        seoCoreTitle: "預設簡體轉繁體",
        seoCoreBody: "開啟頁面即選擇通用簡體轉繁體模式，貼上內容後即可轉換和複製。",
        seoRegionTitle: "台灣與香港繁體",
        seoRegionBody: "面向特定地區發布時，可切換為台灣正體或香港繁體，並按需處理地區用詞。",
        seoUseCaseTitle: "瀏覽器本機處理",
        seoUseCaseBody: "文字不需上傳至伺服器；品牌名、專有名詞和正式文字仍建議人工校對。"
      },
      en: {
        pageTitle: "Simplified to Traditional Chinese Converter Online | JianFan.app",
        pageDescription: "Convert Simplified Chinese to Traditional Chinese online, including Taiwan and Hong Kong variants. Text is processed locally in your browser.",
        eyebrow: "Simplified to Traditional Chinese",
        title: "Simplified to Traditional Chinese Converter",
        lede: "Paste Simplified Chinese and convert it instantly. The standard Traditional mode is selected by default, with Taiwan and Hong Kong options available.",
        featureTitle: "A direct Simplified to Traditional workflow",
        featureRegionTitle: "Regional Traditional variants",
        featureRegionBody: "Switch between standard Traditional Chinese, Taiwan Traditional, Hong Kong Traditional, and regional phrase modes.",
        seoKicker: "Simplified to Traditional",
        seoTitle: "Online Simplified Chinese to Traditional Chinese converter",
        seoIntro: "Use this page for articles, subtitles, social posts, product copy, documentation, and everyday Chinese text conversion.",
        seoCoreTitle: "Correct direction by default",
        seoCoreBody: "The page opens with Simplified to Traditional Chinese selected, ready for paste-and-convert use.",
        seoRegionTitle: "Taiwan and Hong Kong options",
        seoRegionBody: "Choose a regional character and phrase mode when publishing for a specific audience.",
        seoUseCaseTitle: "Local browser processing",
        seoUseCaseBody: "Text stays in the browser. Review brand names, proper nouns, and formal content before publishing."
      },
      ja: {
        pageTitle: "簡体字から繁体字への変換ツール | JianFan.app",
        pageDescription: "中国語の簡体字を繁体字へオンライン変換。台湾繁体字、香港繁体字、地域別表現にも対応し、ブラウザー内で処理します。",
        eyebrow: "簡体字から繁体字",
        title: "簡体字から繁体字へのオンライン変換",
        lede: "中国語の簡体字テキストを貼り付けるだけで繁体字へ変換できます。台湾・香港向けのモードも選択できます。",
        featureTitle: "簡体字から繁体字への実用的な変換",
        featureRegionTitle: "台湾・香港向け表記",
        featureRegionBody: "標準繁体字に加え、台湾繁体字、香港繁体字、地域用語を含むモードを選べます。",
        seoKicker: "簡体字 繁体字 変換",
        seoTitle: "中国語の簡体字を繁体字へ変換",
        seoIntro: "記事、字幕、SNS、製品説明、資料などの中国語テキストを簡体字から繁体字へ変換できます。",
        seoCoreTitle: "変換方向を初期選択",
        seoCoreBody: "ページを開くと簡体字から繁体字への変換モードが選択されています。",
        seoRegionTitle: "地域別モード",
        seoRegionBody: "対象読者に合わせて台湾向けまたは香港向けの表記へ切り替えられます。",
        seoUseCaseTitle: "ブラウザー内で処理",
        seoUseCaseBody: "固有名詞、ブランド名、正式文書は変換後も確認してください。"
      },
      ko: {
        pageTitle: "중국어 간체를 번체로 변환 | JianFan.app",
        pageDescription: "중국어 간체를 번체로 온라인 변환합니다. 대만 번체, 홍콩 번체, 지역 표현 모드를 지원하며 브라우저에서 처리합니다.",
        eyebrow: "간체를 번체로",
        title: "중국어 간체 번체 변환기",
        lede: "중국어 간체 텍스트를 붙여 넣으면 번체로 바로 변환합니다. 대만과 홍콩용 번체 모드도 선택할 수 있습니다.",
        featureTitle: "간체에서 번체로 빠르게 변환",
        featureRegionTitle: "지역별 번체",
        featureRegionBody: "일반 번체 외에 대만 번체, 홍콩 번체, 지역 용어 포함 모드를 선택할 수 있습니다.",
        seoKicker: "간체 번체 변환",
        seoTitle: "온라인 중국어 간체 번체 변환기",
        seoIntro: "글, 자막, 소셜 게시물, 제품 설명, 문서 등 중국어 텍스트를 간체에서 번체로 변환할 수 있습니다.",
        seoCoreTitle: "변환 방향 기본 선택",
        seoCoreBody: "페이지를 열면 간체에서 번체로 변환하는 모드가 선택되어 있습니다.",
        seoRegionTitle: "대만·홍콩 모드",
        seoRegionBody: "대상 독자에 따라 대만 또는 홍콩 번체와 지역 표현을 선택할 수 있습니다.",
        seoUseCaseTitle: "브라우저 로컬 처리",
        seoUseCaseBody: "고유명사, 브랜드명, 공식 문서는 변환 후에도 검토하세요."
      }
    }
  },
  "traditional-to-simplified": {
    defaultConfig: "t2s",
    content: {
      "zh-CN": {
        pageTitle: "繁体转简体 - 免费在线繁体字转简体字转换器 | JianFan.app",
        pageDescription: "免费繁体转简体在线转换器，支持通用繁体、台湾正体与香港繁体转简体，可按地区处理常用词汇，并提供长文本、自定义词库、差异高亮、复制和下载，内容在浏览器本地完成。",
        eyebrow: "繁体字转简体字",
        title: "繁体转简体在线转换",
        lede: "粘贴繁体中文即可转换为简体中文。本页默认选择繁体转简体，也可处理台湾正体、香港繁体和地区用词。",
        featureTitle: "直接完成繁体转简体",
        featureRegionTitle: "识别地区繁体",
        featureRegionBody: "可按来源选择台湾正体或香港繁体转简体，并按需处理常见地区用词。",
        seoKicker: "繁体转简体",
        seoTitle: "在线繁体字转简体字转换器",
        seoIntro: "这个页面面向繁体转简体、繁体字转简体字、繁体中文转简体中文等高频需求。适合阅读资料、整理字幕、改写文案、处理网页内容与日常沟通。",
        seoCoreTitle: "默认繁体转简体",
        seoCoreBody: "打开页面即选择通用繁体转简体模式，粘贴内容后可直接获得简体结果。",
        seoRegionTitle: "台湾与香港来源",
        seoRegionBody: "来源明确时，可选择台湾正体或香港繁体转简体，并处理部分地区词汇。",
        seoUseCaseTitle: "浏览器本地处理",
        seoUseCaseBody: "文字不需要上传到服务器；正式文件、专有名词和语境相关内容仍建议人工复核。"
      },
      "zh-TW": {
        pageTitle: "繁體轉簡體 - 免費線上繁體字轉簡體字轉換器 | JianFan.app",
        pageDescription: "免費繁體轉簡體線上轉換器，支援通用繁體、台灣正體與香港繁體轉簡體，可依地區處理常用詞彙，並提供長文、自訂詞庫、差異標示、複製和下載，內容在瀏覽器本機完成。",
        eyebrow: "繁體字轉簡體字",
        title: "繁體轉簡體線上轉換",
        lede: "貼上繁體中文即可轉換為簡體中文。本頁預設選擇繁體轉簡體，也可處理台灣正體、香港繁體與地區用詞。",
        featureTitle: "直接完成繁體轉簡體",
        featureRegionTitle: "辨識地區繁體",
        featureRegionBody: "可按來源選擇台灣正體或香港繁體轉簡體，並按需處理常見地區用詞。",
        seoKicker: "繁體轉簡體",
        seoTitle: "線上繁體字轉簡體字轉換器",
        seoIntro: "適合繁體轉簡體、繁體字轉簡體字與繁體中文內容轉換，可用於閱讀資料、字幕、文案和網頁內容。",
        seoCoreTitle: "預設繁體轉簡體",
        seoCoreBody: "開啟頁面即選擇通用繁體轉簡體模式，貼上內容後可直接取得簡體結果。",
        seoRegionTitle: "台灣與香港來源",
        seoRegionBody: "來源明確時，可選擇台灣正體或香港繁體轉簡體，並處理部分地區詞彙。",
        seoUseCaseTitle: "瀏覽器本機處理",
        seoUseCaseBody: "文字不需上傳至伺服器；正式文件、專有名詞和語境相關內容仍建議人工複核。"
      },
      en: {
        pageTitle: "Traditional to Simplified Chinese Converter Online | JianFan.app",
        pageDescription: "Convert Traditional Chinese to Simplified Chinese online, including Taiwan and Hong Kong text, custom terms, highlights, TXT downloads, and browser processing.",
        eyebrow: "Traditional to Simplified Chinese",
        title: "Traditional to Simplified Chinese Converter",
        lede: "Paste Traditional Chinese and convert it instantly. Standard Traditional to Simplified is selected by default, with Taiwan and Hong Kong source modes available.",
        featureTitle: "A direct Traditional to Simplified workflow",
        featureRegionTitle: "Regional source handling",
        featureRegionBody: "Choose Taiwan or Hong Kong source modes when you also need common regional phrases converted.",
        seoKicker: "Traditional to Simplified",
        seoTitle: "Online Traditional Chinese to Simplified Chinese converter",
        seoIntro: "Use this page for reading material, subtitles, social posts, product copy, documentation, and everyday Chinese text conversion.",
        seoCoreTitle: "Correct direction by default",
        seoCoreBody: "The page opens with Traditional to Simplified Chinese selected, ready for paste-and-convert use.",
        seoRegionTitle: "Taiwan and Hong Kong sources",
        seoRegionBody: "Select a regional source mode when the original text uses Taiwan or Hong Kong wording.",
        seoUseCaseTitle: "Local browser processing",
        seoUseCaseBody: "Text stays in the browser. Review proper nouns, brands, and formal content before publishing."
      },
      ja: {
        pageTitle: "繁体字から簡体字への変換ツール - 台湾・香港表記対応 | JianFan.app",
        pageDescription: "繁体字を簡体字へ無料で変換。一般繁体字のほか、台湾・香港の字形や地域表現、長文、カスタム辞書、差分表示、コピー、TXT保存に対応し、ブラウザー内で処理します。",
        eyebrow: "繁体字から簡体字",
        title: "繁体字から簡体字へのオンライン変換",
        lede: "中国語の繁体字テキストを貼り付けるだけで簡体字へ変換できます。台湾・香港由来の表現にも対応します。",
        featureTitle: "繁体字から簡体字への実用的な変換",
        featureRegionTitle: "台湾・香港の原文に対応",
        featureRegionBody: "原文に合わせて台湾繁体字または香港繁体字から簡体字へのモードを選べます。",
        seoKicker: "繁体字 簡体字 変換",
        seoTitle: "中国語の繁体字を簡体字へ変換",
        seoIntro: "資料、字幕、SNS、製品説明、Web コンテンツなどを繁体字から簡体字へ変換できます。",
        seoCoreTitle: "変換方向を初期選択",
        seoCoreBody: "ページを開くと繁体字から簡体字への変換モードが選択されています。",
        seoRegionTitle: "地域別の原文",
        seoRegionBody: "台湾または香港の用語を含む原文向けのモードも選択できます。",
        seoUseCaseTitle: "ブラウザー内で処理",
        seoUseCaseBody: "固有名詞、ブランド名、正式文書は変換後も確認してください。"
      },
      ko: {
        pageTitle: "중국어 번체를 간체로 변환 - 대만·홍콩 번체 지원 | JianFan.app",
        pageDescription: "중국어 번체를 간체로 변환하세요. 대만·홍콩 번체와 지역 용어, 긴 글, 사용자 사전, 변경 표시와 TXT 저장을 브라우저에서 지원합니다.",
        eyebrow: "번체를 간체로",
        title: "중국어 번체 간체 변환기",
        lede: "중국어 번체 텍스트를 붙여 넣으면 간체로 바로 변환합니다. 대만과 홍콩 원문용 모드도 선택할 수 있습니다.",
        featureTitle: "번체에서 간체로 빠르게 변환",
        featureRegionTitle: "지역별 원문 처리",
        featureRegionBody: "원문에 따라 대만 또는 홍콩 번체에서 간체로 변환하는 모드를 선택할 수 있습니다.",
        seoKicker: "번체 간체 변환",
        seoTitle: "온라인 중국어 번체 간체 변환기",
        seoIntro: "자료, 자막, 소셜 게시물, 제품 설명, 웹 콘텐츠 등 중국어 텍스트를 번체에서 간체로 변환할 수 있습니다.",
        seoCoreTitle: "변환 방향 기본 선택",
        seoCoreBody: "페이지를 열면 번체에서 간체로 변환하는 모드가 선택되어 있습니다.",
        seoRegionTitle: "대만·홍콩 원문",
        seoRegionBody: "대만 또는 홍콩 지역 용어가 포함된 원문용 모드도 선택할 수 있습니다.",
        seoUseCaseTitle: "브라우저 로컬 처리",
        seoUseCaseBody: "고유명사, 브랜드명, 공식 문서는 변환 후에도 검토하세요."
      }
    }
  },
  "taiwan-traditional": {
    defaultConfig: "s2twp",
    content: {
      "zh-CN": {
        pageTitle: "台湾繁体转换 - 简体转台湾正体 / 大陆用词转台湾用词 | JianFan.app",
        schemaName: "台湾繁体转换 - 简体转台湾正体 / 大陆用词转台湾用词",
        pageDescription:
          "免费台湾繁体字在线转换器，将简体中文转换为台湾正体中文，并处理大陆用词与台湾常用词差异。支持长文本、自定义词库、差异高亮、复制和下载，内容在浏览器本地完成。",
        eyebrow: "台湾正体转换",
        title: "台湾繁体转换：简体转台湾正体",
        lede: "输入简体中文即可转换为更适合台湾读者的正体中文。高级模式会同时处理字形和部分大陆用词转台湾用词需求。",
        featureTitle: "面向台湾地区内容本地化",
        featureRegionTitle: "包含台湾用词",
        featureRegionBody: "使用“简体 → 台湾正体（含用词）”模式，可处理常见地区表达差异。",
        seoKicker: "台湾繁体转换",
        seoTitle: "承接台湾繁体、正体中文转换和地区词转换",
        seoIntro:
          "可完成台湾繁体、简体转台湾正体、正体中文转换和大陆用词转台湾用词等转换任务。适合网页、产品文案、字幕和社群内容进入台湾市场前的文本处理。",
        seoCoreTitle: "简体转台湾正体",
        seoCoreBody: "默认启用台湾正体含用词模式，减少用户在高级配置中反复选择。",
        seoRegionTitle: "大陆词汇对照台湾词汇",
        seoRegionBody: "适合处理软件界面、说明文档、客服话术和营销文案中的地区表达。",
        seoUseCaseTitle: "发布前校对",
        seoUseCaseBody: "转换结果仍建议人工校对，尤其是品牌名、专有名词和语境相关词。"
      },
      "zh-TW": {
        pageTitle: "台灣繁體轉換 - 簡體轉台灣正體與在地用詞轉換 | JianFan.app",
        schemaName: "台灣繁體轉換 - 簡體轉台灣正體與在地用詞轉換",
        pageDescription: "免費台灣繁體線上轉換器，將簡體中文轉為台灣正體中文，並處理中國大陸用詞與台灣慣用詞差異。支援長文、自訂詞庫、差異標示、複製和下載，內容在瀏覽器本機完成。",
        eyebrow: "台灣正體轉換",
        title: "台灣繁體轉換：簡體轉台灣正體",
        lede: "輸入簡體中文即可轉換為更適合台灣讀者的正體中文，並可處理部分地區用詞差異。",
        featureTitle: "面向台灣在地化內容",
        featureRegionTitle: "包含台灣用詞",
        featureRegionBody: "使用「簡體 → 台灣正體（含用詞）」模式，可處理常見地區表達差異。",
        seoKicker: "台灣繁體關鍵詞",
        seoTitle: "承接台灣繁體、正體中文轉換和地區詞轉換",
        seoIntro: "這個頁面適合簡體轉台灣正體、正體中文轉換與台灣在地化文字處理需求。",
        seoCoreTitle: "簡體轉台灣正體",
        seoCoreBody: "預設啟用台灣正體含用詞模式，降低重複選擇設定的成本。",
        seoRegionTitle: "地區詞轉換",
        seoRegionBody: "適合軟體介面、說明文件、客服話術與行銷文案。",
        seoUseCaseTitle: "發布前校對",
        seoUseCaseBody: "轉換結果仍建議人工校對，尤其是品牌名、專有名詞和語境相關詞。"
      },
      en: {
        pageTitle: "Taiwan Traditional Chinese Converter - Regional Wording | JianFan.app",
        schemaName: "Taiwan Traditional Chinese Converter - Regional Wording",
        pageDescription: "Convert Simplified Chinese to Taiwan Traditional Chinese online with regional wording, custom terms, change highlights, TXT downloads, and browser processing.",
        eyebrow: "Taiwan Traditional conversion",
        title: "Taiwan Traditional Chinese Converter",
        lede: "Convert Simplified Chinese text into Taiwan Traditional Chinese with phrase-level regional wording support.",
        featureTitle: "For Taiwan localization workflows",
        featureRegionTitle: "Taiwan wording",
        featureRegionBody: "The Taiwan phrases mode handles character conversion plus common regional wording differences.",
        seoKicker: "Taiwan Traditional conversion",
        seoTitle: "Simplified Chinese to Taiwan Traditional Chinese",
        seoIntro: "Use this page for Taiwan Traditional Chinese conversion, Taiwan phrase localization, web copy, subtitles, and product text.",
        seoCoreTitle: "Default Taiwan mode",
        seoCoreBody: "The converter opens with Taiwan Traditional phrases selected.",
        seoRegionTitle: "Regional localization",
        seoRegionBody: "Useful for UI copy, help docs, support macros, and marketing content.",
        seoUseCaseTitle: "Human review friendly",
        seoUseCaseBody: "Keep reviewing brand names, product terms, and context-sensitive wording after conversion."
      },
      ja: {
        pageTitle: "台湾繁体字変換 - 簡体字を台湾正体字に変換 | JianFan.app",
        schemaName: "台湾繁体字変換 - 簡体字を台湾正体字に変換",
        pageDescription: "中国語の簡体字を台湾向け繁体字・正体字へ無料変換。中国大陸と台湾の地域表現、長文、カスタム辞書、差分表示、コピー、TXT保存に対応し、ブラウザー内で処理します。",
        eyebrow: "台湾繁体字変換",
        title: "台湾 繁体字 変換",
        lede: "簡体字テキストを台湾向けの繁体字に変換し、地域別表現の違いも確認しやすくします。",
        featureTitle: "台湾向け中国語ローカライズに対応",
        featureRegionTitle: "台湾表現",
        featureRegionBody: "台湾用語込みの変換モードで、字形と一部の表現差をまとめて処理できます。",
        seoKicker: "台湾繁体字",
        seoTitle: "簡体字から台湾繁体字へ変換",
        seoIntro: "台湾 繁体字 変換、中国語 簡体字 繁体字 変換、台湾向けローカライズの用途に対応します。",
        seoCoreTitle: "台湾モード",
        seoCoreBody: "このページでは台湾用語込みの変換モードを初期選択します。",
        seoRegionTitle: "地域別表現",
        seoRegionBody: "Web、字幕、製品コピー、説明文の台湾向け調整に使えます。",
        seoUseCaseTitle: "公開前チェック",
        seoUseCaseBody: "固有名詞やブランド名は変換後も人の目で確認してください。"
      },
      ko: {
        pageTitle: "대만 번체 변환 - 중국어 간체·대만 용어 변환 | JianFan.app",
        schemaName: "대만 번체 변환 - 중국어 간체·대만 용어 변환",
        pageDescription: "중국어 간체를 대만 번체로 변환하세요. 대륙·대만 지역 표현, 긴 글, 사용자 사전, 변경 표시, 복사와 TXT 저장을 브라우저에서 지원합니다.",
        eyebrow: "대만 번체 변환",
        title: "대만 번체 변환",
        lede: "중국어 간체 텍스트를 대만 독자에게 맞는 번체와 지역 표현으로 변환합니다.",
        featureTitle: "대만 현지화 작업에 맞춤",
        featureRegionTitle: "대만 표현",
        featureRegionBody: "대만 용어 포함 모드로 글자 변환과 일부 지역 표현 차이를 함께 처리합니다.",
        seoKicker: "대만 번체 변환",
        seoTitle: "중국어 간체를 대만 번체로 변환",
        seoIntro: "대만 번체 변환, 중국어 간체 번체 변환, 현지화 문구 작업에 사용할 수 있습니다.",
        seoCoreTitle: "대만 모드",
        seoCoreBody: "이 페이지는 대만 용어 포함 변환 모드를 기본으로 엽니다.",
        seoRegionTitle: "지역별 표현",
        seoRegionBody: "웹 콘텐츠, 자막, 제품 문구, 설명 텍스트를 대만 독자에 맞게 조정할 때 유용합니다.",
        seoUseCaseTitle: "게시 전 검토",
        seoUseCaseBody: "브랜드명, 고유명사, 문맥 의존 표현은 변환 후에도 사람이 확인하는 것이 좋습니다."
      }
    }
  },
  "hong-kong-traditional": {
    defaultConfig: "s2hkp",
    content: {
      "zh-CN": {
        pageTitle: "香港繁体转换 - 简体转香港繁体 / 港澳繁体在线工具 | JianFan.app",
        pageDescription: "基于 OpenCC 实现的在线香港繁体转换工具，支持简体转香港繁体、港澳繁体和地区用词转换。",
        eyebrow: "香港繁体转换",
        title: "香港繁体转换：简体转港澳繁体",
        lede: "把简体中文转换为更适合香港和港澳读者的繁体文本，适合公告、字幕、网页和产品文案。",
        featureTitle: "面向香港和港澳繁体场景",
        featureRegionTitle: "包含香港用词",
        featureRegionBody: "使用“简体 → 香港繁体（含用词）”模式处理字形和部分地区表达。",
        seoKicker: "港澳繁体转换",
        seoTitle: "承接港澳繁体、香港繁体和地区词转换",
        seoIntro: "这个页面面向港澳繁体、香港繁体转换、地区词转换等长尾需求，默认打开香港繁体含用词模式。",
        seoCoreTitle: "简体转香港繁体",
        seoCoreBody: "适合从大陆简体内容生成香港繁体版本。",
        seoRegionTitle: "港澳地区表达",
        seoRegionBody: "可用于网页、本地化说明、字幕和面向香港读者的社媒文案。",
        seoUseCaseTitle: "保留人工审核",
        seoUseCaseBody: "金融、法律、医疗等高风险文本仍应由专业人员复核。"
      },
      "zh-TW": {
        pageTitle: "香港繁體轉換 - 簡體轉香港繁體 | JianFan.app",
        pageDescription: "基於 OpenCC 實現的線上香港繁體轉換工具，支援簡體轉香港繁體、港澳繁體和地區用詞轉換。",
        eyebrow: "香港繁體轉換",
        title: "香港繁體轉換：簡體轉港澳繁體",
        lede: "把簡體中文轉換為更適合香港和港澳讀者的繁體文字，適合公告、字幕、網頁和產品文案。",
        featureTitle: "面向香港和港澳繁體場景",
        featureRegionTitle: "包含香港用詞",
        featureRegionBody: "使用「簡體 → 香港繁體（含用詞）」模式處理字形和部分地區表達。",
        seoKicker: "港澳繁體關鍵詞",
        seoTitle: "承接港澳繁體、香港繁體和地區詞轉換",
        seoIntro: "這個頁面面向港澳繁體、香港繁體轉換和地區詞轉換需求，預設開啟香港繁體含用詞模式。",
        seoCoreTitle: "簡體轉香港繁體",
        seoCoreBody: "適合從大陸簡體內容生成香港繁體版本。",
        seoRegionTitle: "港澳地區表達",
        seoRegionBody: "可用於網頁、本地化說明、字幕和面向香港讀者的社群文案。",
        seoUseCaseTitle: "保留人工審核",
        seoUseCaseBody: "金融、法律、醫療等高風險文字仍應由專業人員複核。"
      },
      en: {
        pageTitle: "Hong Kong Traditional Chinese Converter | JianFan.app",
        pageDescription: "Convert Simplified Chinese to Hong Kong Traditional Chinese with phrase-level regional wording support. Built with OpenCC.",
        eyebrow: "Hong Kong Traditional conversion",
        title: "Hong Kong Traditional Chinese Converter",
        lede: "Convert Simplified Chinese text into Hong Kong Traditional Chinese for web copy, subtitles, announcements, and product text.",
        featureTitle: "For Hong Kong localization",
        featureRegionTitle: "Hong Kong wording",
        featureRegionBody: "The Hong Kong phrases mode handles character conversion plus common regional wording differences.",
        seoKicker: "Hong Kong Traditional conversion",
        seoTitle: "Simplified Chinese to Hong Kong Traditional Chinese",
        seoIntro: "Use this page for Hong Kong Traditional Chinese conversion and regional phrase localization.",
        seoCoreTitle: "Default Hong Kong mode",
        seoCoreBody: "This page opens the converter with Hong Kong Traditional phrases selected.",
        seoRegionTitle: "Local wording",
        seoRegionBody: "Useful for web content, help docs, subtitles, and social copy.",
        seoUseCaseTitle: "Review sensitive text",
        seoUseCaseBody: "Legal, financial, medical, and official text should still receive specialist review."
      },
      ja: {
        pageTitle: "香港 繁体字 変換 | JianFan.app",
        pageDescription: "OpenCC を基に、簡体字を香港向け繁体字に変換。中国語の香港繁体字表記や地域別表現に対応します。",
        eyebrow: "香港繁体字変換",
        title: "香港 繁体字 変換",
        lede: "簡体字テキストを香港向けの繁体字に変換し、地域別表現の違いも確認しやすくします。",
        featureTitle: "香港向け中国語ローカライズ",
        featureRegionTitle: "香港表現",
        featureRegionBody: "香港用語込みの変換モードで、字形と一部の表現差をまとめて処理できます。",
        seoKicker: "香港繁体字",
        seoTitle: "簡体字から香港繁体字へ変換",
        seoIntro: "香港 繁体字 変換、中国語 簡体字 繁体字 変換、香港向けローカライズの用途に対応します。",
        seoCoreTitle: "香港モード",
        seoCoreBody: "このページでは香港用語込みの変換モードを初期選択します。",
        seoRegionTitle: "地域別表現",
        seoRegionBody: "Web、字幕、製品コピー、説明文の香港向け調整に使えます。",
        seoUseCaseTitle: "専門文書の確認",
        seoUseCaseBody: "法務、金融、医療などの文章は専門家の確認を前提にしてください。"
      },
      ko: {
        pageTitle: "홍콩 번체 변환 | JianFan.app",
        pageDescription: "OpenCC 기반 도구로 중국어 간체를 홍콩 번체로 변환하고 지역 표현 차이를 확인할 수 있습니다.",
        eyebrow: "홍콩 번체 변환",
        title: "홍콩 번체 변환",
        lede: "중국어 간체 텍스트를 홍콩 독자에게 맞는 번체와 지역 표현으로 변환합니다.",
        featureTitle: "홍콩 현지화 작업에 맞춤",
        featureRegionTitle: "홍콩 표현",
        featureRegionBody: "홍콩 용어 포함 모드로 글자 변환과 일부 지역 표현 차이를 함께 처리합니다.",
        seoKicker: "홍콩 번체 변환",
        seoTitle: "중국어 간체를 홍콩 번체로 변환",
        seoIntro: "홍콩 번체 변환, 중국어 간체 번체 변환, 현지화 문구 작업에 사용할 수 있습니다.",
        seoCoreTitle: "홍콩 모드",
        seoCoreBody: "이 페이지는 홍콩 용어 포함 변환 모드를 기본으로 엽니다.",
        seoRegionTitle: "지역별 표현",
        seoRegionBody: "웹 콘텐츠, 자막, 제품 문구, 설명 텍스트를 홍콩 독자에 맞게 조정할 때 유용합니다.",
        seoUseCaseTitle: "전문 문서 검토",
        seoUseCaseBody: "법률, 금융, 의료 문서는 전문가 검토를 전제로 사용하세요."
      }
    }
  },
  "file-text-converter": {
    defaultConfig: "s2t",
    content: {
      "zh-CN": {
        pageTitle: "Word/PDF/TXT/Excel 文件简繁转换 | JianFan.app",
        pageDescription: "把 Word、PDF、TXT、Excel 文件上传到 JianFan.app，在浏览器端提取文本并基于 OpenCC 进行简繁转换。",
        eyebrow: "文件文本转换",
        title: "Word、PDF、TXT、Excel 文本简繁转换",
        lede: "上传 Word、PDF、TXT 或 Excel 文件后，JianFan.app 会在浏览器端提取文本，并进行简体转繁体、繁体转简体和地区版本转换。",
        featureTitle: "适合文件内容的轻量转换流程",
        featureFlowTitle: "复制粘贴即可处理",
        featureFlowBody: "文件在浏览器端读取文本，不需要后端处理，适合快速转换文档片段。",
        seoKicker: "文件文本转换",
        seoTitle: "承接 Word、PDF、TXT、Excel 简繁转换需求",
        seoIntro:
          "支持 word简体繁体转换、word文档简繁转换、pdf简繁转换、txt文件简繁转换和 excel简繁转换等文件转换任务。文件内容在浏览器端读取文本后再转换。",
        seoCoreTitle: "Word 文档简繁转换",
        seoCoreBody: "上传 DOCX 文件后提取段落文本，转换后可复制回文档。",
        seoRegionTitle: "PDF/TXT/Excel 文本",
        seoRegionBody: "适合处理 PDF 可选中文字、TXT 全文和 Excel 单元格文本。",
        seoUseCaseTitle: "批量文件的现实路径",
        seoUseCaseBody: "支持多选文件并合并提取文本；复杂排版仍建议转换后人工复核格式。"
      },
      "zh-TW": {
        pageTitle: "Word/PDF/TXT/Excel 檔案簡繁轉換 | JianFan.app",
        pageDescription: "把 Word、PDF、TXT、Excel 文件上傳到 JianFan.app，在瀏覽器端提取文字並基於 OpenCC 進行簡繁轉換。",
        eyebrow: "文件文字轉換",
        title: "Word、PDF、TXT、Excel 文字簡繁轉換",
        lede: "上傳 Word、PDF、TXT 或 Excel 文件後，JianFan.app 會在瀏覽器端提取文字，並進行簡繁轉換和地區版本轉換。",
        featureTitle: "適合文件內容的輕量轉換流程",
        featureFlowTitle: "複製貼上即可處理",
        featureFlowBody: "文件在瀏覽器端讀取文字，不需要後端處理，適合快速轉換文件片段。",
        seoKicker: "文件場景關鍵詞",
        seoTitle: "承接 Word、PDF、TXT、Excel 簡繁轉換需求",
        seoIntro: "這個頁面適合 Word 文件、PDF、TXT、Excel 文字的簡繁轉換。文件內容會在瀏覽器端提取文字後再轉換。",
        seoCoreTitle: "Word 文件簡繁轉換",
        seoCoreBody: "上傳 DOCX 文件後提取段落文字，轉換後可複製回文件。",
        seoRegionTitle: "PDF/TXT/Excel 文字",
        seoRegionBody: "適合處理 PDF 可選文字、TXT 全文和 Excel 儲存格文字。",
        seoUseCaseTitle: "批量文件流程",
        seoUseCaseBody: "支援多選文件並合併提取文字；複雜排版仍建議轉換後人工複核格式。"
      },
      en: {
        pageTitle: "Chinese Document Converter - Word, PDF, TXT, Excel | JianFan.app",
        pageDescription: "Upload Word, PDF, TXT, or Excel files, extract text in the browser, and convert Simplified and Traditional Chinese with OpenCC.",
        eyebrow: "Document text conversion",
        title: "Chinese text converter for Word, PDF, TXT, and Excel",
        lede: "Upload Word, PDF, TXT, or Excel files, extract text locally in the browser, and convert it between Simplified and Traditional Chinese.",
        featureTitle: "A lightweight document text workflow",
        featureFlowTitle: "Copy, convert, paste back",
        featureFlowBody: "Files are read locally in the browser without backend processing, making document text conversion faster.",
        seoKicker: "Document text conversion",
        seoTitle: "Convert Chinese text copied from Word, PDF, TXT, and Excel",
        seoIntro: "Use this page when you need a Chinese converter for Word documents, PDFs, TXT files, or Excel cells. Text is extracted locally before conversion.",
        seoCoreTitle: "Word text conversion",
        seoCoreBody: "Upload DOCX files, extract paragraph text, convert it, and paste the result back into your document.",
        seoRegionTitle: "PDF, TXT, and Excel text",
        seoRegionBody: "Works well for selectable PDF text, plain TXT content, and spreadsheet cell text.",
        seoUseCaseTitle: "Batch file note",
        seoUseCaseBody: "Multiple files can be selected and merged into the input area; review formatting manually after conversion."
      },
      ja: {
        pageTitle: "Word・PDF・TXT・Excel の中国語簡繁変換 | JianFan.app",
        pageDescription: "Word、PDF、TXT、Excel ファイルからブラウザー内でテキストを抽出し、OpenCC を基に簡繁変換できます。",
        eyebrow: "文書テキスト変換",
        title: "Word・PDF・TXT・Excel の簡体字 繁体字 変換",
        lede: "Word、PDF、TXT、Excel ファイルをアップロードし、ブラウザー内でテキストを抽出して簡体字と繁体字を変換できます。",
        featureTitle: "文書テキスト向けの軽量ワークフロー",
        featureFlowTitle: "コピーして変換",
        featureFlowBody: "ファイルはブラウザー内で読み取られ、バックエンド処理なしで文書テキストを変換できます。",
        seoKicker: "文書変換",
        seoTitle: "Word、PDF、TXT、Excel からコピーした中国語を変換",
        seoIntro: "Word、PDF、TXT、Excel ファイルの中国語テキストをブラウザー内で抽出し、簡体字・繁体字変換に使えます。",
        seoCoreTitle: "Word テキスト変換",
        seoCoreBody: "DOCX ファイルをアップロードして段落テキストを抽出し、変換後に文書へ戻せます。",
        seoRegionTitle: "PDF/TXT/Excel",
        seoRegionBody: "選択可能な PDF 文字、TXT 全文、Excel セルの文字に対応します。",
        seoUseCaseTitle: "一括変換の注意",
        seoUseCaseBody: "複数ファイルを選択して入力欄にまとめられます。複雑なレイアウトは変換後に確認してください。"
      },
      ko: {
        pageTitle: "Word, PDF, TXT, Excel 중국어 간체 번체 변환 | JianFan.app",
        pageDescription: "Word, PDF, TXT, Excel 파일에서 브라우저 안에서 텍스트를 추출하고 OpenCC 기반으로 간체와 번체를 변환합니다.",
        eyebrow: "문서 텍스트 변환",
        title: "Word, PDF, TXT, Excel 텍스트 간체 번체 변환",
        lede: "Word, PDF, TXT, Excel 파일을 업로드하면 브라우저 안에서 텍스트를 추출해 간체와 번체로 변환합니다.",
        featureTitle: "문서 텍스트에 맞춘 간단한 흐름",
        featureFlowTitle: "복사해서 변환",
        featureFlowBody: "파일은 브라우저 안에서 읽고 백엔드 처리 없이 문서 텍스트를 변환합니다.",
        seoKicker: "문서 텍스트 변환",
        seoTitle: "Word, PDF, TXT, Excel에서 복사한 중국어 변환",
        seoIntro: "Word 문서, PDF, TXT, Excel 파일의 중국어 텍스트를 브라우저 안에서 추출해 간체 번체 변환에 사용할 수 있습니다.",
        seoCoreTitle: "Word 텍스트 변환",
        seoCoreBody: "DOCX 파일을 업로드해 문단 텍스트를 추출하고 변환 후 다시 문서에 붙여 넣을 수 있습니다.",
        seoRegionTitle: "PDF/TXT/Excel",
        seoRegionBody: "선택 가능한 PDF 텍스트, TXT 전문, Excel 셀 텍스트에 적합합니다.",
        seoUseCaseTitle: "일괄 파일 참고",
        seoUseCaseBody: "여러 파일을 선택해 입력 영역에 합칠 수 있습니다. 복잡한 형식은 변환 후 직접 확인하세요."
      }
    }
  },
  "japanese-kanji-converter": {
    defaultConfig: "jp2t",
    content: {
      "zh-CN": {
        pageTitle: "日文新字体旧字体转换 - 旧汉字/新汉字在线转换 | JianFan.app",
        pageDescription:
          "在线日文新字体旧字体转换工具，支持新字体转旧字体、旧字体转新字体、变化字高亮和新旧字体对照表，文本在浏览器本地处理。",
        eyebrow: "日文新旧字体转换",
        title: "日文新字体旧字体转换",
        lede: "输入日文汉字文本，即可在新字体和旧字体之间转换。适合旧汉字转换、书法印刷表记、历史资料整理和人名地名校对辅助。",
        featureTitle: "面向日文汉字表记转换",
        featureRegionTitle: "新字体与旧字体",
        featureRegionBody: "默认使用“日文新字体 → 旧字体”，也可在高级选项中切换为“旧字体 → 日文新字体”。",
        featureFlowTitle: "变化字高亮与对照",
        featureFlowBody: "转换后自动高亮发生变化的旧汉字或新字体，并按出现次数生成去重对照表。",
        seoKicker: "日文新旧字体转换",
        seoTitle: "承接旧字体 新字体 変換、旧漢字変換和 Kyujitai 转换需求",
        seoIntro:
          "支持日文新字体旧字体转换、旧汉字转换、旧字体新字体转换，以及 Shinjitai to Kyujitai、Kyujitai converter 等转换任务。转换在浏览器端执行，能力基于 OpenCC 实现。",
        seoCoreTitle: "新字体转旧字体",
        seoCoreBody: "适合把现代日文常见新字体转换为旧字体，用于旧汉字表记草稿、书法印刷和历史风格文本。",
        seoRegionTitle: "旧字体高亮和对照表",
        seoRegionBody: "转换完成后可查看变化字高亮与新旧字体对照表，适合逐字校对旧汉字和现代字形。",
        seoUseCaseTitle: "正式文本需复核",
        seoUseCaseBody: "姓名、户籍、登记录入、古文书引用等场景存在异体字和上下文差异，转换后仍应依据原件或权威资料人工确认。"
      },
      "zh-TW": {
        pageTitle: "日文新字體舊字體轉換 - 舊漢字/新漢字線上轉換 | JianFan.app",
        pageDescription: "線上日文新字體舊字體轉換工具，支援新字體轉舊字體、舊字體轉新字體、變化字高亮與新舊字體對照表，文字在瀏覽器本機處理。",
        eyebrow: "日文新舊字體轉換",
        title: "日文新字體舊字體轉換",
        lede: "輸入日文漢字文字，即可在新字體和舊字體之間轉換，適合舊漢字表記、歷史資料整理和人名地名校對輔助。",
        featureTitle: "面向日文漢字表記轉換",
        featureRegionTitle: "新字體與舊字體",
        featureRegionBody: "預設使用「日文新字體 → 舊字體」，也可在進階選項中切換為「舊字體 → 日文新字體」。",
        featureFlowTitle: "變化字高亮與對照",
        featureFlowBody: "轉換後自動高亮發生變化的舊漢字或新字體，並依出現次數產生去重對照表。",
        seoKicker: "日文新舊字體關鍵詞",
        seoTitle: "承接旧字体 新字体 変換、旧漢字変換和 Kyujitai 轉換需求",
        seoIntro: "這個頁面面向日文新字體舊字體轉換、舊漢字轉換、Shinjitai to Kyujitai 和 Kyujitai converter 等搜尋需求。轉換在瀏覽器端執行，能力基於 OpenCC 實現。",
        seoCoreTitle: "新字體轉舊字體",
        seoCoreBody: "適合把現代日文常見新字體轉換為舊字體，用於舊漢字表記草稿、書法印刷和歷史風格文字。",
        seoRegionTitle: "舊字體高亮和對照表",
        seoRegionBody: "轉換完成後可查看變化字高亮與新舊字體對照表，適合逐字校對舊漢字和現代字形。",
        seoUseCaseTitle: "正式文字需複核",
        seoUseCaseBody: "姓名、戶籍、登記、古文書引用等場景存在異體字和上下文差異，轉換後仍應依據原件或權威資料人工確認。"
      },
      en: {
        pageTitle: "Japanese Shinjitai Kyujitai Converter | JianFan.app",
        pageDescription:
          "Convert Japanese Shinjitai and Kyujitai both ways, highlight changed kanji, and review a deduplicated comparison table. Processing stays in your browser.",
        eyebrow: "Japanese kanji conversion",
        title: "Japanese Shinjitai and Kyujitai Converter",
        lede: "Convert Japanese kanji text between modern Shinjitai and old Kyujitai forms for draft review, historical materials, design copy, and name-place checking.",
        featureTitle: "For Japanese old and new kanji forms",
        featureRegionTitle: "Shinjitai and Kyujitai",
        featureRegionBody: "This page opens with Japanese Shinjitai to Kyujitai selected. You can switch to Kyujitai to Shinjitai in the advanced options.",
        featureFlowTitle: "Highlight and compare changes",
        featureFlowBody: "Changed Shinjitai or Kyujitai are highlighted automatically and collected in a deduplicated table with occurrence counts.",
        seoKicker: "Japanese kanji conversion",
        seoTitle: "Built for Kyujitai converter, Shinjitai to Kyujitai, and old kanji conversion",
        seoIntro:
          "Use this page for Japanese old kanji conversion, Shinjitai to Kyujitai, Kyujitai to Shinjitai, old Japanese kanji converter, and Japanese character variant checking. Conversion runs locally in the browser and is built with OpenCC.",
        seoCoreTitle: "Shinjitai to Kyujitai",
        seoCoreBody: "Convert common modern Japanese kanji forms into older Kyujitai forms for drafts, typography checks, and historical-style text.",
        seoRegionTitle: "Highlighted kanji comparison",
        seoRegionBody: "Review changed kanji in context and use the Shinjitai–Kyujitai comparison table for character-by-character checking.",
        seoUseCaseTitle: "Review official text",
        seoUseCaseBody: "Names, registers, legal text, historical quotations, and rare variants still need human review against original or authoritative sources."
      },
      ja: {
        pageTitle: "旧字体 新字体 変換 - 旧漢字変換ツール | JianFan.app",
        pageDescription:
          "旧字体 新字体 変換と旧漢字変換に対応。変更箇所をハイライトし、新旧字体対照表を自動作成。テキストはブラウザー内で処理します。",
        eyebrow: "旧字体 新字体 変換",
        title: "旧字体 新字体 変換ツール",
        lede: "日本語テキストを貼り付けるだけで、新字体から旧字体、旧字体から新字体へ変換できます。旧漢字の表記確認、古い資料の整理、書道・印刷物の下書きに使えます。",
        featureTitle: "旧漢字と新字体の確認に対応",
        featureRegionTitle: "双方向変換",
        featureRegionBody: "初期設定は「日本語新字体 → 旧字体」です。詳細オプションから「旧字体 → 日本語新字体」に切り替えられます。",
        featureFlowTitle: "変更箇所をハイライト",
        featureFlowBody: "変換された旧字体・新字体を本文中で強調し、出現回数付きの新旧字体対照表にまとめます。",
        seoKicker: "旧字体 新字体 キーワード",
        seoTitle: "旧字体 新字体 変換、旧漢字変換、新字体 旧字体 変換に対応",
        seoIntro:
          "このページは「旧字体 新字体 変換」「旧漢字 変換」「新字体 旧字体 変換」「旧漢字 新漢字 変換」「Kyujitai converter」などの用途に対応します。変換はブラウザー内で実行され、OpenCC を基にしています。",
        seoCoreTitle: "新字体から旧字体へ",
        seoCoreBody: "現代日本語の新字体を旧字体へ変換し、旧漢字表記の下書きやデザイン確認に使えます。",
        seoRegionTitle: "新旧字体対照表",
        seoRegionBody: "変換後の変更箇所をハイライト表示し、新字体と旧字体の対応を重複なしの比較表で一文字ずつ確認できます。",
        seoUseCaseTitle: "正式表記は確認が必要",
        seoUseCaseBody: "戸籍、登記、氏名、地名、古文書引用などは異体字や文脈差があるため、変換後も原本や公式資料で確認してください。"
      },
      ko: {
        pageTitle: "일본 신자체 구자체 변환 | JianFan.app",
        pageDescription: "일본 신자체와 구자체를 양방향으로 변환하고 변경 한자를 강조 표시하며 중복 없는 대조표를 제공합니다. 텍스트는 브라우저에서 처리됩니다.",
        eyebrow: "일본 한자 신구자체 변환",
        title: "일본 신자체 구자체 변환",
        lede: "일본어 한자 텍스트를 신자체와 구자체 사이에서 변환합니다. 옛 한자 표기 확인, 역사 자료 정리, 인명·지명 검토 보조에 사용할 수 있습니다.",
        featureTitle: "일본어 한자 표기 변환",
        featureRegionTitle: "신자체와 구자체",
        featureRegionBody: "기본값은 일본 신자체에서 구자체로 변환입니다. 고급 옵션에서 구자체에서 신자체로 바꿀 수 있습니다.",
        featureFlowTitle: "변경 한자 강조와 대조",
        featureFlowBody: "변환된 신자체 또는 구자체를 본문에서 강조하고 등장 횟수와 함께 중복 없는 대조표로 정리합니다.",
        seoKicker: "일본어 한자 변환",
        seoTitle: "Shinjitai to Kyujitai, Kyujitai converter, 일본 구자체 변환",
        seoIntro: "일본 신자체 구자체 변환과 옛 한자 변환을 지원합니다. Shinjitai to Kyujitai 또는 반대 방향을 선택할 수 있습니다. 변환은 브라우저 안에서 실행되며 OpenCC를 기반으로 합니다.",
        seoCoreTitle: "신자체에서 구자체로",
        seoCoreBody: "현대 일본어 한자 표기를 구자체로 바꾸어 역사풍 텍스트, 디자인 시안, 문서 검토에 활용할 수 있습니다.",
        seoRegionTitle: "신구자체 강조 대조표",
        seoRegionBody: "변환 후 달라진 한자를 강조 결과와 신자체·구자체 대조표에서 글자별로 확인할 수 있습니다.",
        seoUseCaseTitle: "공식 표기는 확인 필요",
        seoUseCaseBody: "이름, 호적, 등기, 지명, 고문서 인용에는 이체자와 문맥 차이가 있으므로 원본이나 공식 자료로 다시 확인하세요."
      }
    }
  }
};

const localePaths = {
  "zh-CN": "/",
  "zh-TW": "/zh-tw/",
  en: "/en/",
  ja: "/ja/",
  ko: "/ko/"
};

const supportedPageSlugs = Object.keys(landingPages);

const elements = {
  localeSelect: document.querySelector("#localeSelect"),
  engineStatus: document.querySelector("#engineStatus"),
  configSelect: document.querySelector("#configSelect"),
  autoConvert: document.querySelector("#autoConvert"),
  customDictionaryForm: document.querySelector("#customDictionaryForm"),
  customDictionarySource: document.querySelector("#customDictionarySource"),
  customDictionaryTarget: document.querySelector("#customDictionaryTarget"),
  customDictionaryCount: document.querySelector("#customDictionaryCount"),
  customDictionaryEmpty: document.querySelector("#customDictionaryEmpty"),
  customDictionaryList: document.querySelector("#customDictionaryList"),
  customDictionaryStatus: document.querySelector("#customDictionaryStatus"),
  customDictionaryClear: document.querySelector("#customDictionaryClear"),
  fileDrop: document.querySelector("#fileDrop"),
  fileInput: document.querySelector("#fileInput"),
  fileImportStatus: document.querySelector("#fileImportStatus"),
  inputText: document.querySelector("#inputText"),
  outputText: document.querySelector("#outputText"),
  inputCount: document.querySelector("#inputCount"),
  outputCount: document.querySelector("#outputCount"),
  japaneseComparison: document.querySelector("#japaneseComparison"),
  japaneseComparisonSummary: document.querySelector("#japaneseComparisonSummary"),
  japaneseComparisonEmpty: document.querySelector("#japaneseComparisonEmpty"),
  japaneseComparisonResults: document.querySelector("#japaneseComparisonResults"),
  japaneseHighlightPreview: document.querySelector("#japaneseHighlightPreview"),
  japanesePreviewNote: document.querySelector("#japanesePreviewNote"),
  japaneseSourceHeading: document.querySelector("#japaneseSourceHeading"),
  japaneseTargetHeading: document.querySelector("#japaneseTargetHeading"),
  japaneseComparisonBody: document.querySelector("#japaneseComparisonBody"),
  japanesePairsNote: document.querySelector("#japanesePairsNote"),
  convertButton: document.querySelector("#convertButton"),
  copyButton: document.querySelector("#copyButton"),
  downloadButton: document.querySelector("#downloadButton"),
  clearButton: document.querySelector("#clearButton"),
  sampleButton: document.querySelector("#sampleButton"),
  swapButton: document.querySelector("#swapButton"),
  modeButtons: [...document.querySelectorAll(".mode-card")]
};

const converterCache = new Map();
let enginePromise;

function loadEngine() {
  // Keep editing, locale navigation and file import usable if the CDN is offline.
  enginePromise ??= import("https://cdn.jsdelivr.net/npm/opencc-wasm@0.12.0/dist/esm/index.js")
    .then(module => module.default)
    .catch(error => {
      enginePromise = null;
      throw error;
    });
  return enginePromise;
}
const activePageSlug = getActivePageSlug();
let activeLocale = getInitialLocale();
let activeConfig =
  new URLSearchParams(window.location.search).get("config") ||
  landingPages[activePageSlug]?.defaultConfig ||
  "s2t";
let conversionToken = 0;
let convertTimer;
let copyTimer;
let clearedText = "";
let currentStatusKey = "statusIdle";
let currentStatusType = "idle";
let customDictionaryEntries = loadCustomDictionaryEntries();
let currentCustomDictionaryStatus = { key: "", values: {} };
let currentJapaneseComparison = null;
let currentJapaneseRestore = (value) => value;

refreshDynamicLocaleContent();
setConfig(activeConfig);
updateCounts();
scheduleConvert();

elements.localeSelect.addEventListener("change", () => {
  const nextLocale = elements.localeSelect.value;
  localStorage.setItem("jianfan-locale", nextLocale);
  localStorage.setItem("jianfan-locale-manual", "1");
  navigateToLocale(nextLocale);
});

document.querySelectorAll("[data-usage]").forEach(button => {
  button.addEventListener("click", () => {
    if (!elements.inputText.value) {
      const rows = button.closest(".usage-example").querySelectorAll("tbody th");
      elements.inputText.value = Array.from(rows, cell => cell.textContent).join("、");
    }
    setConfig(button.dataset.usage);
    elements.inputText.focus({ preventScroll: true });
    elements.inputText.closest(".converter").scrollIntoView({ block: "start" });
    scheduleConvert(0, true, true);
  });
});

elements.configSelect.addEventListener("change", () => {
  setConfig(elements.configSelect.value);
  scheduleConvert(0);
});

elements.modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setConfig(button.dataset.config);
    scheduleConvert(0);
  });
});

elements.inputText.addEventListener("input", () => {
  scheduleConvert(260, elements.autoConvert.checked);
});

elements.autoConvert.addEventListener("change", () => {
  if (elements.autoConvert.checked) scheduleConvert(0);
  else if (elements.outputText.getAttribute("aria-busy") === "true") scheduleConvert(0, false);
});

elements.customDictionaryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addOrUpdateCustomDictionaryEntry();
});

elements.customDictionaryClear.addEventListener("click", () => {
  if (!customDictionaryEntries.length || !window.confirm(t("customDictionaryClearConfirm"))) return;
  customDictionaryEntries = [];
  commitCustomDictionaryChange("customDictionaryCleared");
});

window.addEventListener("storage", (event) => {
  if (event.key !== CUSTOM_DICTIONARY_STORAGE_KEY) return;
  customDictionaryEntries = loadCustomDictionaryEntries();
  currentCustomDictionaryStatus = { key: "", values: {} };
  renderCustomDictionary();
  scheduleConvert(0);
});

elements.fileInput.addEventListener("change", () => {
  handleFiles(elements.fileInput.files);
  elements.fileInput.value = "";
});

elements.fileDrop.addEventListener("dragover", (event) => {
  event.preventDefault();
  elements.fileDrop.classList.add("is-dragging");
});

elements.fileDrop.addEventListener("dragleave", () => {
  elements.fileDrop.classList.remove("is-dragging");
});

elements.fileDrop.addEventListener("drop", (event) => {
  event.preventDefault();
  elements.fileDrop.classList.remove("is-dragging");
  handleFiles(event.dataTransfer.files);
});

elements.convertButton.addEventListener("click", () => scheduleConvert(0, true, true));

elements.clearButton.addEventListener("click", () => {
  const previous = elements.inputText.value;
  elements.inputText.value = clearedText;
  clearedText = previous;
  scheduleConvert(0, elements.autoConvert.checked);
  elements.inputText.focus();
});

elements.sampleButton.addEventListener("click", () => {
  elements.inputText.value = getConversionSample(activeConfig);
  updateCounts();
  scheduleConvert(0);
});

elements.swapButton.addEventListener("click", () => {
  const previousOutput = elements.outputText.value;
  // A direction change must never replace an unconverted draft with an empty result.
  if (previousOutput) elements.inputText.value = previousOutput;
  setConfig(getReverseConfig(activeConfig));
  updateCounts();
  scheduleConvert(0);
});

elements.copyButton.addEventListener("click", async () => {
  if (!elements.outputText.value) return;
  const token = conversionToken;
  try {
    await navigator.clipboard.writeText(elements.outputText.value);
    if (token !== conversionToken) return;
    setStatus("statusCopied", "ready");
    elements.copyButton.textContent = t("copyDone");
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      elements.copyButton.textContent = t("copy");
      if (currentStatusKey === "statusCopied") setStatus("statusReady", "ready");
    }, 1800);
  } catch {
    if (token !== conversionToken) return;
    elements.outputText.focus({ preventScroll: true });
    elements.outputText.select();
    setStatus("statusCopyError", "error");
  }
});

elements.downloadButton.addEventListener("click", () => {
  if (!elements.outputText.value) return;
  const blob = new Blob([elements.outputText.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `jianfan-${activeConfig}.txt`;
  anchor.click();
  URL.revokeObjectURL(url);
  setStatus("statusDownloaded", "ready");
});

function getInitialLocale() {
  const pathLocale = getLocaleFromPath();
  if (pathLocale) return pathLocale;
  return "zh-CN";
}

function refreshDynamicLocaleContent() {
  setStatus(currentStatusKey, currentStatusType);
  renderCustomDictionary();
  renderJapaneseComparison(currentJapaneseComparison, currentJapaneseRestore);
}

function t(key) {
  return getDictionary(activeLocale)[key] || translations["zh-CN"][key] || key;
}

function formatMessage(key, values = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}

function formatNumber(number) {
  return new Intl.NumberFormat(activeLocale).format(number);
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${Math.floor(bytes / 1024 / 1024)} MB`;
  if (bytes >= 1024) return `${Math.floor(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function loadCustomDictionaryEntries() {
  try {
    const storedValue = localStorage.getItem(CUSTOM_DICTIONARY_STORAGE_KEY);
    return normalizeCustomDictionaryEntries(storedValue ? JSON.parse(storedValue) : []);
  } catch (error) {
    console.warn(error);
    return [];
  }
}

function saveCustomDictionaryEntries() {
  try {
    localStorage.setItem(CUSTOM_DICTIONARY_STORAGE_KEY, JSON.stringify(customDictionaryEntries));
    return true;
  } catch (error) {
    console.warn(error);
    return false;
  }
}

function addOrUpdateCustomDictionaryEntry() {
  const source = elements.customDictionarySource.value.trim();
  const target = elements.customDictionaryTarget.value.trim();

  if (!source || !target) {
    setCustomDictionaryStatus("customDictionaryRequired");
    (source ? elements.customDictionaryTarget : elements.customDictionarySource).focus();
    return;
  }

  if (source.length > MAX_CUSTOM_DICTIONARY_TERM_LENGTH || target.length > MAX_CUSTOM_DICTIONARY_TERM_LENGTH) {
    setCustomDictionaryStatus("customDictionaryTooLong", { limit: MAX_CUSTOM_DICTIONARY_TERM_LENGTH });
    return;
  }

  const existingIndex = customDictionaryEntries.findIndex((entry) => entry.source === source);
  let statusKey = "customDictionaryAdded";

  if (existingIndex >= 0) {
    customDictionaryEntries[existingIndex] = {
      ...customDictionaryEntries[existingIndex],
      target,
      enabled: true
    };
    statusKey = "customDictionaryUpdated";
  } else {
    if (customDictionaryEntries.length >= MAX_CUSTOM_DICTIONARY_ENTRIES) {
      setCustomDictionaryStatus("customDictionaryLimit", { limit: MAX_CUSTOM_DICTIONARY_ENTRIES });
      return;
    }

    customDictionaryEntries.unshift({
      id: createCustomDictionaryId(),
      source,
      target,
      enabled: true
    });
  }

  elements.customDictionarySource.value = "";
  elements.customDictionaryTarget.value = "";
  commitCustomDictionaryChange(statusKey);
  elements.customDictionarySource.focus();
}

function createCustomDictionaryId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `dictionary-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function commitCustomDictionaryChange(statusKey) {
  const saved = saveCustomDictionaryEntries();
  setCustomDictionaryStatus(saved ? statusKey : "customDictionaryStorageError");
  renderCustomDictionary();
  if (elements.inputText.value) scheduleConvert(0);
}

function setCustomDictionaryStatus(key, values = {}) {
  currentCustomDictionaryStatus = { key, values };
  elements.customDictionaryStatus.textContent = key ? formatMessage(key, values) : "";
}

function renderCustomDictionary() {
  if (!elements.customDictionaryList) return;

  const enabledCount = customDictionaryEntries.filter((entry) => entry.enabled).length;
  elements.customDictionaryCount.textContent = formatMessage("customDictionaryCount", {
    enabled: formatNumber(enabledCount),
    total: formatNumber(customDictionaryEntries.length)
  });
  elements.customDictionaryEmpty.hidden = customDictionaryEntries.length > 0;
  elements.customDictionaryClear.hidden = customDictionaryEntries.length === 0;
  elements.customDictionaryList.replaceChildren();

  for (const entry of customDictionaryEntries) {
    const listItem = document.createElement("li");

    const enabledInput = document.createElement("input");
    enabledInput.type = "checkbox";
    enabledInput.checked = entry.enabled;
    enabledInput.setAttribute("aria-label", formatMessage("customDictionaryEntryEnabledLabel", { source: entry.source }));
    enabledInput.addEventListener("change", () => {
      entry.enabled = enabledInput.checked;
      commitCustomDictionaryChange("customDictionaryUpdated");
    });

    const enabledLabel = document.createElement("label");
    enabledLabel.className = "custom-dictionary-toggle";
    enabledLabel.dataset.dictionarySource = entry.source;
    enabledLabel.title = formatMessage("customDictionaryEntryEnabledLabel", { source: entry.source });
    enabledLabel.append(enabledInput);

    const pair = document.createElement("div");
    pair.className = "custom-dictionary-entry-pair";

    const source = document.createElement("span");
    source.className = "custom-dictionary-term";
    source.textContent = entry.source;

    const arrow = document.createElement("span");
    arrow.className = "custom-dictionary-entry-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";

    const target = document.createElement("span");
    target.className = "custom-dictionary-term";
    target.textContent = entry.target;

    const removeButton = document.createElement("button");
    removeButton.className = "custom-dictionary-remove";
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", formatMessage("customDictionaryDeleteLabel", { source: entry.source }));
    removeButton.title = formatMessage("customDictionaryDeleteLabel", { source: entry.source });
    removeButton.addEventListener("click", () => {
      customDictionaryEntries = customDictionaryEntries.filter((candidate) => candidate.id !== entry.id);
      commitCustomDictionaryChange("customDictionaryRemoved");
    });

    pair.append(source, arrow, target);
    listItem.append(enabledLabel, pair, removeButton);
    elements.customDictionaryList.append(listItem);
  }

  const { key, values } = currentCustomDictionaryStatus;
  elements.customDictionaryStatus.textContent = key ? formatMessage(key, values) : "";
}

function getDictionary(locale) {
  return {
    ...(translations[locale] || translations["zh-CN"]),
    ...(landingPages[activePageSlug]?.content?.[locale] || {})
  };
}

function getActivePageSlug() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const firstContentSegment = ["zh-tw", "en", "ja", "ko"].includes(segments[0]) ? segments[1] : segments[0];
  return supportedPageSlugs.includes(firstContentSegment) ? firstContentSegment : "";
}

function getLocaleFromPath() {
  const path = window.location.pathname.replace(/\/+$/, "/");
  if (path.startsWith("/zh-tw/")) return "zh-TW";
  if (path.startsWith("/en/")) return "en";
  if (path.startsWith("/ja/")) return "ja";
  if (path.startsWith("/ko/")) return "ko";
  return "zh-CN";
}

function navigateToLocale(locale) {
  const targetPath = getLocalizedPath(locale, activePageSlug);
  const targetUrl = new URL(window.location.href);
  targetUrl.pathname = targetPath;
  targetUrl.searchParams.set("config", activeConfig);

  if (window.location.pathname === targetPath) {
    activeLocale = locale;
    refreshDynamicLocaleContent();
    return;
  }

  window.location.assign(targetUrl);
}

function getLocalizedPath(locale, pageSlug = "") {
  const base = localePaths[locale] || "/";
  if (!pageSlug) return base;
  return base === "/" ? `/${pageSlug}/` : `${base}${pageSlug}/`;
}

function setConfig(config) {
  activeConfig = config;
  elements.configSelect.value = config;
  document.querySelectorAll("[data-usage]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.usage === config));
  });
  const summary = elements.configSelect.closest("details")?.querySelector("summary");
  if (summary) {
    const basic = elements.modeButtons.some(button => button.dataset.config === config);
    summary.textContent = basic ? t("advancedSummary") : elements.configSelect.selectedOptions[0]?.textContent || t("advancedSummary");
  }
  elements.modeButtons.forEach((button) => {
    const isActive = button.dataset.config === config;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-checked", String(isActive));
  });
  const url = new URL(window.location.href);
  url.searchParams.set("config", config);
  window.history.replaceState({}, "", url);
  clearJapaneseComparison();
}

function scheduleConvert(delay = 260, run = true, reveal = false) {
  // Invalidate in-flight work before the debounce interval, including manual edits.
  const token = ++conversionToken;
  window.clearTimeout(convertTimer);
  window.clearTimeout(copyTimer);
  elements.copyButton.textContent = t("copy");
  elements.outputText.value = "";
  clearJapaneseComparison();
  const hasText = Boolean(elements.inputText.value.trim());
  if (elements.inputText.value) clearedText = "";
  elements.clearButton.textContent = t(clearedText ? "undoClear" : "clear");
  elements.clearButton.disabled = !elements.inputText.value && !clearedText;
  elements.convertButton.disabled = !hasText;
  updateCounts();
  if (!hasText || !run) {
    setStatus(hasText ? "statusManual" : "statusIdle");
    return;
  }
  setStatus("statusLoading");
  convertTimer = window.setTimeout(() => convertText(token, reveal), delay);
}

async function getConverter(config) {
  const OpenCC = await loadEngine();
  if (!converterCache.has(config)) {
    converterCache.set(config, OpenCC.Converter({ config }));
  }
  return { OpenCC, converter: await converterCache.get(config) };
}

async function convertText(token, reveal) {
  const input = elements.inputText.value;
  if (input.length > MAX_INPUT_CHARACTERS) {
    elements.outputText.value = "";
    clearJapaneseComparison();
    updateCounts();
    setStatus("statusTextTooLong", "error");
    return;
  }

  try {
    const { OpenCC, converter } = await getConverter(activeConfig);
    if (token !== conversionToken) return;
    const customConversion = prepareCustomDictionaryConversion(OpenCC, customDictionaryEntries, input);
    const result = await convertWithChunks(converter, customConversion.text, token);
    if (token !== conversionToken) return;
    const restored = await customConversion.restore(result);
    if (token !== conversionToken) return;
    elements.outputText.value = restored;
    if (isJapaneseComparisonMode()) {
      currentJapaneseComparison = analyzeCharacterChanges(customConversion.text, result);
      currentJapaneseRestore = customConversion.restore;
      renderJapaneseComparison(currentJapaneseComparison, currentJapaneseRestore);
    } else {
      clearJapaneseComparison();
    }
    updateCounts();
    setStatus("statusReady", "ready");
    if (reveal && window.matchMedia("(max-width: 900px)").matches) {
      elements.outputText.closest(".result-panel").scrollIntoView({ block: "nearest" });
    }
  } catch (error) {
    if (token !== conversionToken) return;
    console.error(error);
    converterCache.delete(activeConfig);
    clearJapaneseComparison();
    setStatus("statusError", "error");
  }
}

function isJapaneseComparisonMode() {
  return activePageSlug === "japanese-kanji-converter" && ["jp2t", "t2jp"].includes(activeConfig);
}

function clearJapaneseComparison() {
  currentJapaneseComparison = null;
  currentJapaneseRestore = (value) => value;
  renderJapaneseComparison();
}

function renderJapaneseComparison(analysis = null, restore = (value) => value) {
  if (!elements.japaneseComparison) return;

  const isJapaneseMode = isJapaneseComparisonMode();
  const isReverse = activeConfig === "t2jp";
  elements.japaneseSourceHeading.textContent = t(isReverse ? "japaneseKyujitaiHeading" : "japaneseShinjitaiHeading");
  elements.japaneseTargetHeading.textContent = t(isReverse ? "japaneseShinjitaiHeading" : "japaneseKyujitaiHeading");
  elements.japaneseComparisonSummary.textContent = "";
  elements.japaneseHighlightPreview.replaceChildren();
  elements.japaneseComparisonBody.replaceChildren();
  elements.japanesePreviewNote.hidden = true;
  elements.japanesePairsNote.hidden = true;

  if (!isJapaneseMode || !analysis || analysis.totalChanges === 0 || analysis.alignmentLimited) {
    elements.japaneseComparisonEmpty.textContent = !isJapaneseMode
      ? t("japaneseComparisonUnsupported")
      : analysis?.alignmentLimited
        ? t("japaneseComparisonAlignmentLimited")
        : analysis
          ? t("japaneseComparisonNoChanges")
          : t("japaneseComparisonEmpty");
    elements.japaneseComparisonEmpty.hidden = false;
    elements.japaneseComparisonResults.hidden = true;
    return;
  }

  elements.japaneseComparisonEmpty.hidden = true;
  elements.japaneseComparisonResults.hidden = false;
  elements.japaneseComparisonSummary.textContent = formatMessage("japaneseComparisonSummary", {
    changes: formatNumber(analysis.totalChanges),
    pairs: formatNumber(analysis.uniqueChanges)
  });

  for (const segment of analysis.segments) {
    const restoredText = restore(segment.text);
    if (!restoredText) continue;
    if (segment.changed) {
      const mark = document.createElement("mark");
      mark.textContent = restoredText;
      elements.japaneseHighlightPreview.append(mark);
    } else {
      elements.japaneseHighlightPreview.append(document.createTextNode(restoredText));
    }
  }

  for (const pair of analysis.pairs) {
    const row = document.createElement("tr");
    const source = document.createElement("td");
    const target = document.createElement("td");
    const count = document.createElement("td");
    source.className = "japanese-comparison-glyph";
    target.className = "japanese-comparison-glyph is-target";
    source.textContent = pair.source || "–";
    target.textContent = pair.target || "–";
    count.textContent = formatNumber(pair.count);
    row.append(source, target, count);
    elements.japaneseComparisonBody.append(row);
  }

  if (analysis.previewTruncated) {
    elements.japanesePreviewNote.textContent = formatMessage("japanesePreviewTruncated", {
      limit: formatNumber(DEFAULT_JAPANESE_PREVIEW_LIMIT)
    });
    elements.japanesePreviewNote.hidden = false;
  }

  if (analysis.pairsTruncated) {
    elements.japanesePairsNote.textContent = formatMessage("japanesePairsTruncated", {
      limit: formatNumber(DEFAULT_JAPANESE_PAIR_LIMIT)
    });
    elements.japanesePairsNote.hidden = false;
  }
}

function updateCounts() {
  elements.copyButton.disabled = !elements.outputText.value;
  elements.downloadButton.disabled = !elements.outputText.value;
  elements.inputCount.textContent = elements.inputText.value.length;
  elements.outputCount.textContent = elements.outputText.value.length;
}

async function convertWithChunks(converter, input, token) {
  const chunks = splitTextForConversion(input);

  if (chunks.length === 1) {
    return converter(input);
  }

  setStatus("statusConverting");

  const output = [];
  for (const chunk of chunks) {
    if (token !== conversionToken) return "";
    output.push(await converter(chunk));
    await yieldToBrowser();
  }

  return output.join("");
}

function splitTextForConversion(text) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + CONVERSION_CHUNK_SIZE, text.length);

    if (end < text.length) {
      end = findChunkBoundary(text, start, end);
    }

    chunks.push(text.slice(start, end));
    start = end;
  }

  return chunks;
}

function findChunkBoundary(text, start, hardEnd) {
  const minEnd = start + Math.floor(CONVERSION_CHUNK_SIZE * 0.65);
  const searchArea = text.slice(minEnd, hardEnd);
  const relativeBoundary = Math.max(...CHUNK_BREAKPOINTS.map((breakpoint) => searchArea.lastIndexOf(breakpoint)));

  if (relativeBoundary >= 0) {
    return minEnd + relativeBoundary + 1;
  }

  const previousCode = text.charCodeAt(hardEnd - 1);
  if (previousCode >= 0xd800 && previousCode <= 0xdbff) {
    return hardEnd - 1;
  }

  return hardEnd;
}

function yieldToBrowser() {
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

function setStatus(key, type = "idle") {
  currentStatusKey = key;
  currentStatusType = type;
  elements.outputText.setAttribute("aria-busy", String(key === "statusLoading" || key === "statusConverting"));
  elements.engineStatus.dataset.state = key;
  const feedback = document.getElementById("resultFeedback");
  feedback.textContent = type === "error" || key === "statusDownloaded" ? t(key) : "";
  feedback.classList.toggle("is-error", type === "error");
  elements.engineStatus.classList.toggle("is-ready", type === "ready");
  elements.engineStatus.classList.toggle("is-error", type === "error");
  elements.engineStatus.lastElementChild.textContent = t(key);
}

async function handleFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;

  setFileImportStatus(t("fileReading"));

  const imported = [];
  const errors = [];
  let importedLength = 0;

  for (const file of files) {
    try {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        throw new Error(formatMessage("fileTooLarge", { name: file.name, limit: formatBytes(MAX_FILE_SIZE_BYTES) }));
      }

      const text = await extractTextFromFile(file);
      if (text.trim()) {
        const trimmedText = text.trim();
        const entryLength = `===== ${file.name} =====\n${trimmedText}`.length + (imported.length ? 2 : 0);

        if (importedLength + entryLength > MAX_INPUT_CHARACTERS) {
          throw new Error(formatMessage("textTooLong", { limit: formatNumber(MAX_INPUT_CHARACTERS) }));
        }

        imported.push({ name: file.name, text: trimmedText });
        importedLength += entryLength;
      } else {
        errors.push(formatMessage("fileFailed", { name: file.name }));
      }
    } catch (error) {
      console.error(error);
      errors.push(error.message || formatMessage("fileFailed", { name: file.name }));
    }
  }

  if (imported.length) {
    elements.inputText.value = imported
      .map((item) => `===== ${item.name} =====\n${item.text}`)
      .join("\n\n");
    updateCounts();
    setFileImportStatus(
      [formatMessage("fileImported", { count: imported.length }), ...errors].filter(Boolean).join(" ")
    );
    scheduleConvert(0);
    elements.inputText.focus();
  } else {
    setFileImportStatus(errors.join(" "));
  }
}

async function extractTextFromFile(file) {
  const extension = getFileExtension(file.name);

  if (["txt", "md", "csv"].includes(extension)) {
    return file.text();
  }

  if (extension === "docx") {
    return extractDocxText(file);
  }

  if (["xlsx", "xls"].includes(extension)) {
    return extractSpreadsheetText(file);
  }

  if (extension === "pdf") {
    return extractPdfText(file);
  }

  throw new Error(formatMessage("fileUnsupported", { name: file.name }));
}

async function extractDocxText(file) {
  await loadScript("https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js", "mammoth");
  const result = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return result.value || "";
}

async function extractSpreadsheetText(file) {
  await loadScript("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js", "XLSX");
  const workbook = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
  return workbook.SheetNames.map((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const csv = window.XLSX.utils.sheet_to_csv(sheet, { blankrows: false });
    return `--- ${sheetName} ---\n${csv}`;
  })
    .filter(Boolean)
    .join("\n\n");
}

async function extractPdfText(file) {
  const pdfjsLib = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs");
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs";

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    cMapUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",
    cMapPacked: true,
    standardFontDataUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/"
  }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }

  return pages.join("\n\n");
}

function loadScript(src, globalName) {
  if (window[globalName]) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error(src));
    document.head.append(script);
  });
}

function getFileExtension(fileName) {
  return fileName.split(".").pop()?.toLowerCase() || "";
}

function setFileImportStatus(message) {
  elements.fileImportStatus.textContent = message;
}

function getReverseConfig(config) {
  const reverse = {
    s2t: "t2s",
    t2s: "s2t",
    s2tw: "tw2s",
    s2twp: "tw2sp",
    s2hk: "hk2s",
    s2hkp: "hk2sp",
    tw2s: "s2tw",
    hk2s: "s2hk",
    t2tw: "tw2t",
    t2hk: "hk2t",
    jp2t: "t2jp",
    t2jp: "jp2t"
  };
  return reverse[config] || "t2s";
}

async function convertChineseTextForAgent(value, config = "s2t") {
  const text = String(value ?? "");
  if (!SUPPORTED_CONVERSION_CONFIG_SET.has(config)) {
    throw new RangeError(`Unsupported conversion config: ${config}`);
  }
  if (text.length > MAX_INPUT_CHARACTERS) {
    throw new RangeError(`Text exceeds the ${MAX_INPUT_CHARACTERS} character limit.`);
  }
  if (!text) return "";

  const { converter } = await getConverter(config);
  const output = [];
  for (const chunk of splitTextForConversion(text)) {
    output.push(await converter(chunk));
    await yieldToBrowser();
  }
  return output.join("");
}

globalThis.JianFanAgentTools = Object.freeze({
  configs: SUPPORTED_CONVERSION_CONFIGS,
  convertChineseText: convertChineseTextForAgent,
  maxInputCharacters: MAX_INPUT_CHARACTERS
});
document.dispatchEvent(new Event("jianfan-agent-tools-ready"));
