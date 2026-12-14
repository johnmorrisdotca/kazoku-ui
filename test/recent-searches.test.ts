import assert from "node:assert/strict";
import { test } from "vitest";
import { DEFAULT_MAX, filterSearches, parseHistory, parseMax, rememberSearch, removeSearch, WORDS } from "../src/recent-searches/index.ts";

test("remember puts the latest spelling first, removes repeats and caps the history", () => {
  const items = ["Cedar", "Pine", "Cypress"];
  assert.deepEqual(rememberSearch(items, " ＰＩＮＥ ", 2), ["ＰＩＮＥ", "Cedar"]);
  assert.deepEqual(rememberSearch(items, " "), items);
  assert.deepEqual(items, ["Cedar", "Pine", "Cypress"]);
  assert.equal(Array.from({ length: 15 }, (_, i) => String(i)).reduce((history, item) => rememberSearch(history, item), [] as string[]).length, 10);
});

test("reads only usable stored queries, keeping the newest spelling", () => {
  for (const bad of [null, "{", "42", "null", '{"item":"Pine"}']) assert.deepEqual(parseHistory(bad), []);
  const value = JSON.stringify([" Pine ", "", null, false, "PINE", "Cypress", "Cedar"]);
  assert.deepEqual(parseHistory(value, 2), ["Pine", "Cypress"]);
});

test("filters and removes without changing the stored list", () => {
  const items = ["Japanese maple", "Pine", "Pine cone", "マツ"];
  assert.deepEqual(filterSearches(items, " ＰＩＮ "), ["Pine", "Pine cone"]);
  assert.deepEqual(filterSearches(items, "ﾏﾂ"), ["マツ"]);
  assert.deepEqual(filterSearches(items, ""), items);
  assert.deepEqual(filterSearches(items, "Cedar"), []);
  assert.deepEqual(removeSearch(items, " PINE "), ["Japanese maple", "Pine cone", "マツ"]);
});

test("accepts a positive whole max and has the same labels in both languages", () => {
  for (const bad of [null, "", "zero", "0", "-1", "2.5", "Infinity"]) assert.equal(parseMax(bad), DEFAULT_MAX);
  assert.equal(parseMax("3"), 3);
  assert.deepEqual(Object.keys(WORDS.en), Object.keys(WORDS.ja));
  assert.deepEqual(Object.keys(WORDS.en), Object.keys(WORDS.fr));
  assert.match(WORDS.en.remove("Pine"), /Pine/);
  assert.match(WORDS.ja.remove("Pine"), /Pine/);
  assert.match(WORDS.fr.remove("Pine"), /Pine/);
});
