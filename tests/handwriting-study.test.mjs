import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { studyCopy } from "../scripts/handwriting-study-content.mjs";

const read = (name) => readFile(new URL("../" + name, import.meta.url), "utf8");
const context = { URLSearchParams };
const script = await read("handwriting-study.js");
vm.runInNewContext(script, context);
vm.runInNewContext(await read("han-character-worksheet.js"), context);
const { parseWords, examples, localMeaning, sampleSentence, readBook, cardCharacter, mandarinVoice } = context.HandwritingStudy;
const words = parseWords(await read("data/handwriting-words.tsv"));

test("the HSK examples use the selected form, word pronunciation and level order", () => {
  assert.ok(words.size > 3000);
  const pairs = (c, traditional) => JSON.parse(JSON.stringify(examples(words, c, traditional)));
  assert.deepEqual(pairs("行", false).slice(0, 2), [["银行", "yínháng"], ["行走", "xíngzǒu"]]);
  assert.deepEqual(pairs("行", true)[0], ["銀行", "yínháng"]);
  assert.deepEqual(pairs("木", true)[0], ["木頭", "mùtou"]);
  assert.deepEqual(pairs("𠮷", false), []);
  for (const c of words.keys()) {
    for (const traditional of [false, true]) {
      const items = examples(words, c, traditional);
      assert.ok(items.length && items.length <= 3);
      assert.equal(new Set(items.map(([word]) => word)).size, items.length);
      for (const [word, pinyin] of items) {
        assert.ok(word.includes(c), word + " lacks " + c);
        assert.match(pinyin, /^[\p{L} '’]+$/u);
      }
    }
  }
});

test("all writing samples have explanations and example sentences, including traditional forms", () => {
  for (const c of "人木中大行學学") {
    for (const lang of ["zh-CN", "zh-TW", "ja", "ko"]) assert.ok(localMeaning(c, lang));
    assert.ok(sampleSentence(c, true).includes(c));
    assert.ok(sampleSentence(c, false).includes(c));
  }
  assert.equal(localMeaning("木", "en"), undefined); // Uses the existing English dictionary.
  assert.match(sampleSentence("行", true), /銀行.+人行道/);
  assert.match(sampleSentence("行", false), /银行.+人行道/);
  assert.equal(sampleSentence("𠮷", true), "");
});

test("card fragments accept one ideograph, including a supplementary character", () => {
  assert.equal(cardCharacter("#card=" + encodeURIComponent("𠮷")), "𠮷");
  for (const hash of ["", "#card=木人", "#card=abc", "#card=%", "#card=<div>", "#practice=木"]) {
    assert.equal(cardCharacter(hash), "");
  }
});

test("a saved list contains unique characters in order and fits a worksheet", () => {
  assert.equal(readBook(null).length, 0);
  assert.equal(readBook("木 木a行!𠮷木").join(""), "木行𠮷");
  const source = Array.from({length: 60}, (_, i) => String.fromCodePoint(0x4e00 + i)).join("");
  const { MAX_CHARACTERS, extractHanCharacters } = context.HanCharacterWorksheetCore;
  assert.equal(readBook(source).join(""), source.slice(0, MAX_CHARACTERS));
  assert.equal(extractHanCharacters(readBook(source).join("")).join(""), readBook(source).join(""));
});

test("Mandarin speech prefers local voices and avoids Cantonese", () => {
  const cn = { lang: "zh-CN", localService: true };
  const tw = { lang: "cmn-Hant-TW", localService: true };
  const others = [{ lang: "zh-HK" }, {lang: "yue"}, {lang: "en-US"}];
  assert.equal(mandarinVoice(others, false), undefined);
  assert.equal(mandarinVoice([...others, tw, cn], false), cn);
  assert.equal(mandarinVoice([cn, tw], true), tw);
  assert.equal(mandarinVoice([{ lang: "zh_TW", localService: false }, cn], true), cn);
});

test("study controls, data disclosures, FAQ and worksheet links ship in every locale", async () => {
  for (const [lang, prefix] of Object.entries({ "zh-CN": "", "zh-TW": "zh-tw/", en: "en/", ja: "ja/", ko: "ko/" })) {
    const html = await read(prefix + "chinese-handwriting-recognition/index.html");
    const copy = studyCopy[lang];
    assert.ok(html.includes(copy.note));
    assert.match(html, /src="\/handwriting-study.js"[\s\S]*src="\/handwriting-recognition.js"/);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const faq = schema["@graph"].find((item) => item["@type"] === "FAQPage").mainEntity;
    for (const text of [copy.privacy, copy.faq[1], copy.teacher[1]]) {
      assert.ok(html.includes("<p>" + text + "</p>"));
      assert.ok(faq.some((q) => q.acceptedAnswer.text === text));
    }
    for (const id of ["Jump", "Play", "Save", "Share", "Listen", "Practice", "Link", "Embed", "Widget", "Sheet", "Words", "Sentence"]) {
      assert.equal(html.split('id="study' + id + '"').length, 2);
    }
    assert.ok(html.includes('id="studyPractice" href="/' + prefix + 'han-character-worksheet/"'));
  }
  assert.match(script, /hanzi-writer@\d+\.\d+\.\d+\/dist\/hanzi-writer.min.js/);
  assert.match(script, /script.integrity = "sha384-[\w+/]{64}"/);
  assert.doesNotMatch(await read("korean-hanja-handwriting-recognition/index.html"), /handwriting-study.js/);
});
