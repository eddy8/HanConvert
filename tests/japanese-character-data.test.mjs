import assert from "node:assert/strict";
import test from "node:test";

import {
  JAPANESE_CHARACTER_CATEGORIES,
  filterJapaneseCharacters
} from "../japanese-character-data.js";

test("provides comprehensive, unique character lists for every category", () => {
  const categoryIds = JAPANESE_CHARACTER_CATEGORIES.map((category) => category.id);
  assert.deepEqual(categoryIds, ["hiragana", "katakana", "halfwidth", "symbols"]);

  const totalEntries = JAPANESE_CHARACTER_CATEGORIES.reduce((total, category) => {
    assert.equal(new Set(category.entries.map((entry) => entry.character)).size, category.entries.length, category.id);
    return total + category.entries.length;
  }, 0);

  assert.ok(totalEntries >= 240);
});

test("derives matching hiragana and katakana readings", () => {
  const hiragana = JAPANESE_CHARACTER_CATEGORIES.find((category) => category.id === "hiragana");
  const katakana = JAPANESE_CHARACTER_CATEGORIES.find((category) => category.id === "katakana");
  assert.equal(hiragana.entries.length, katakana.entries.length);
  assert.deepEqual(katakana.entries.find((entry) => entry.character === "ガ"), { character: "ガ", reading: "ga" });
  assert.deepEqual(katakana.entries.find((entry) => entry.character === "ッ"), { character: "ッ", reading: "xtsu" });
});

test("filters by character, normalized width, or reading", () => {
  const halfwidth = JAPANESE_CHARACTER_CATEGORIES.find((category) => category.id === "halfwidth").entries;
  assert.deepEqual(filterJapaneseCharacters(halfwidth, "ﾌ").map((entry) => entry.character), ["ﾌ"]);
  assert.ok(filterJapaneseCharacters(halfwidth, "fu").some((entry) => entry.character === "ﾌ"));
  assert.ok(filterJapaneseCharacters(halfwidth, "フ").some((entry) => entry.character === "ﾌ"));
});

test("symbol search accepts the displayed name and the original search key", () => {
  const symbol = { character: "ゞ", reading: "voiced-iteration", label: "浊音重复符" };
  for (const query of ["浊音", "voiced-iteration", "ゞ"]) {
    assert.deepEqual(filterJapaneseCharacters([symbol], query), [symbol]);
  }
});

test("localized character buttons expose readable symbol names in text and accessible labels", async () => {
  const { readFile } = await import("node:fs/promises");
  for (const prefix of ["", "zh-tw/", "en/", "ja/", "ko/"]) {
    const page = await readFile(new URL("../" + prefix + "japanese-characters/index.html", import.meta.url), "utf8");
    const symbols = [...page.matchAll(/data-reading="([^"]*-[^"]*)" aria-label="([^"]+)"><span>[^<]+<\/span><small>([^<]+)<\/small>/g)];
    assert.ok(symbols.length > 0);
    for (const [, key, accessibleName, label] of symbols) {
      assert.notEqual(key, label, prefix + key);
      assert.ok(accessibleName.endsWith(label), prefix + key);
    }
  }
});
