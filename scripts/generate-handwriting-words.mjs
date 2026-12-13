// node scripts/generate-handwriting-words.mjs /path/to/hsk30.csv
// Input and LICENSE: https://github.com/ivankra/hsk30 (MIT). Never publish the full CSV.
import { createHash } from "node:crypto";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const file = process.argv[2];
if (!file) throw new Error("Provide hsk30.csv with its LICENSE in the same folder.");
const csv = await readFile(file, "utf8");
if (createHash("sha256").update(csv).digest("hex") !== "8c2b73f74776240bcf154624730fc6fb2c42c254d5c5d0f88943878b8e575b9b") {
  throw new Error("Unexpected hsk30.csv. Review the source, format and license first.");
}

// Keep short, unambiguous entries in level order. Only the initial unquoted
// columns are used. Omit variant notation and the dictionary references.
const words = new Map();
for (const line of csv.split(/\r?\n/)) {
  const match = line.match(/^L[\d-]+,(\p{Unified_Ideograph}{2,4}),(\p{Unified_Ideograph}{2,4}),([\p{L} '’]+),/u);
  if (!match) continue;
  const [, simplified, traditional, pinyin] = match;
  if (!words.has(simplified)) words.set(simplified, [simplified, traditional === simplified ? "" : traditional, pinyin].join("\t"));
}
const target = new URL("../data/", import.meta.url);
await copyFile(join(dirname(file), "LICENSE"), new URL("handwriting-words-LICENSE.txt", target));
await writeFile(new URL("handwriting-words.tsv", target), [...words.values()].join("\n") + "\n");
console.log(`Generated ${words.size} word examples.`);
