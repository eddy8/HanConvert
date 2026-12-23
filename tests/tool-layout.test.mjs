import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const prefixes = ["", "zh-tw/", "en/", "ja/", "ko/"];

test("direction pages put the editors before optional settings, while file conversion starts with upload", async () => {
  for (const prefix of prefixes) {
    for (const slug of ["simplified-to-traditional", "traditional-to-simplified", "hong-kong-traditional", "taiwan-traditional", "file-text-converter"]) {
      const path = prefix + slug + "/index.html";
      const page = await readFile(new URL("../" + path, import.meta.url), "utf8");
      const controls = [...page.matchAll(/id="(inputText|outputText|configSelect|customDictionary|fileInput)"/g)].map(match => match[1]);
      const editors = ["inputText", "outputText"];
      const options = ["configSelect", "customDictionary", "fileInput"];
      assert.deepEqual(controls, slug === "file-text-converter" ? [...options, ...editors] : [...editors, ...options], path);
    }
  }
});
