import assert from "node:assert/strict";
import { test } from "vitest";

import { chipLabel, chipText, cleanValue, cleanValues, countActive, fill, groupLabel, optionLabel, parseAddressValues, readAddress, sameValue, toggleValue, writeAddress, type FilterGroup, type FilterOption } from "../src/filter-bar/model.ts";
import { WORDS, languageOf, wordsFor } from "../src/filter-bar/words.ts";

const months = [
  { value: "jan", label: "Jan", labelJa: "1月" },
  { value: "feb", label: "Feb", labelJa: "2月" },
  { value: "mar", label: "Mar", labelJa: "3月" },
  { value: "apr", label: "Apr", labelJa: "4月" },
];
const month: FilterGroup = { id: "month", label: "Month", labelJa: "月", options: months, multiple: true };
const sky: FilterGroup = { id: "sky", label: "Sky", options: [{ value: "north", label: "North", labelJa: "北" }, { value: "south", label: "South" }] };
const groups = [month, sky];
const [north, south] = sky.options as [FilterOption, FilterOption];

test("a value keeps only the options of the group, once each, in the order of the options", () => {
  assert.deepEqual(cleanValues(month, ["mar", "jan", "mar", "nope"]), ["jan", "mar"]);
  assert.deepEqual(cleanValues(month, null), []);
});

test("a group that is not multiple holds one choice, the first listed", () => {
  assert.deepEqual(cleanValues(sky, ["south", "north"]), ["south"]);
  assert.deepEqual(cleanValues(sky, ["nope"]), []);
});

test("a whole value has every group, drops the unknown and is a new object", () => {
  const given = { month: ["feb"], other: ["x"] };
  const clean = cleanValue(groups, given);
  assert.deepEqual(clean, { month: ["feb"], sky: [] });
  assert.notEqual(clean.month, given.month);
  assert.deepEqual(cleanValue(groups, null), { month: [], sky: [] });
});

test("ticking adds to a multiple group, takes off what was on, and swaps in a single group", () => {
  assert.deepEqual(toggleValue(month, ["jan"], "mar"), ["jan", "mar"]);
  assert.deepEqual(toggleValue(month, ["jan", "mar"], "jan"), ["mar"]);
  assert.deepEqual(toggleValue(sky, ["north"], "south"), ["south"]);
  assert.deepEqual(toggleValue(sky, ["south"], "south"), []);
});

test("the active count is the groups with a choice, not the choices", () => {
  assert.equal(countActive(groups, {}), 0);
  assert.equal(countActive(groups, { month: ["jan", "feb"], sky: [] }), 1);
  assert.equal(countActive(groups, { month: ["jan", "feb"], sky: ["north"] }), 2);
  assert.equal(sameValue(groups, { month: ["jan"] }, { month: ["jan"], sky: [] }), true);
  assert.equal(sameValue(groups, { month: ["jan"] }, { month: ["feb"] }), false);
});

test("a chip says any, the one chosen, or how many, in the language", () => {
  assert.equal(chipText(month, [], "en", WORDS.en), "any");
  assert.equal(chipText(month, ["jan"], "en", WORDS.en), "Jan");
  assert.equal(chipText(month, ["jan", "feb"], "en", WORDS.en), "2 chosen");
  assert.equal(chipText(month, ["jan"], "ja", WORDS.ja), "1月");
  assert.equal(chipText(month, ["jan", "feb", "mar"], "ja", WORDS.ja), "3件選択中");
  assert.equal(chipText(month, ["gone"], "en", WORDS.en), "any");
});

test("Japanese names fall back to the English where there is none", () => {
  assert.equal(groupLabel(month, "ja"), "月");
  assert.equal(groupLabel(sky, "ja"), "Sky");
  assert.equal(groupLabel(month, "en"), "Month");
  assert.equal(optionLabel(north, "ja"), "北");
  assert.equal(optionLabel(south, "ja"), "South");
});

test("the address has one key for each group id, values joined by commas, in the order of the options", () => {
  assert.deepEqual(parseAddressValues(month, "feb,jan,nope"), ["jan", "feb"]);
  assert.deepEqual(readAddress(groups, "?month=mar,jan&sky=south&keep=1"), { month: ["jan", "mar"], sky: ["south"] });
  assert.deepEqual(readAddress(groups, "?keep=1"), {});
  assert.deepEqual(readAddress(groups, "?month="), { month: [] });
  assert.equal(writeAddress("", groups, { month: ["jan", "mar"], sky: ["north"] }), "?month=jan%2Cmar&sky=north");
  assert.deepEqual(readAddress(groups, writeAddress("", groups, { month: ["jan", "mar"], sky: ["north"] })), { month: ["jan", "mar"], sky: ["north"] });
});

test("writing keeps other parameters, drops an emptied group and does not keep the page's start", () => {
  assert.equal(writeAddress("?keep=1&month=feb", groups, { month: [], sky: ["north"] }), "?keep=1&sky=north");
  assert.equal(writeAddress("?month=jan", groups, {}), "");
  assert.equal(writeAddress("", groups, { month: ["jan"] }, { month: ["jan"] }), "");
  assert.equal(writeAddress("", groups, { month: [] }, { month: ["jan"] }), "?month=");
  assert.deepEqual(readAddress(groups, "?month="), { month: [] });
});

test("the labels are in both languages, every key in both", () => {
  assert.deepEqual(Object.keys(WORDS.ja).sort(), Object.keys(WORDS.en).sort());
  assert.deepEqual(Object.keys(WORDS.fr).sort(), Object.keys(WORDS.en).sort());
  for (const language of ["en", "ja", "fr"] as const) for (const [key, text] of Object.entries(WORDS[language])) assert.ok(text.length > 0, `${language}.${key}`);
  assert.deepEqual(Object.keys(WORDS.ja).filter((key) => WORDS.en[key as keyof typeof WORDS.en].includes("{n}") !== WORDS.ja[key as keyof typeof WORDS.ja].includes("{n}")), [], "the same keys take a number in both");
  assert.equal(languageOf("ja-JP"), "ja");
  assert.equal(languageOf("fr-CA"), "fr");
  assert.equal(languageOf("en-CA"), "en");
  assert.equal(wordsFor("en", { filters: "Narrow down" }).filters, "Narrow down");
  assert.equal(fill(WORDS.en.show, 12), "Show 12");
  assert.equal(fill(WORDS.ja.show, 12), "12件を表示");
});

test("a chip takes the group's short name when it has one, in each language, and the group's name when it has not", () => {
  const short: FilterGroup = { id: "month", label: "Best month", labelJa: "見ごろの月", chipLabel: "Month", options: months };
  assert.equal(chipLabel(short, "en"), "Month");
  assert.equal(chipLabel(short, "ja"), "見ごろの月", "no short Japanese name: the group's Japanese name, never the English short one");
  assert.equal(chipLabel({ ...short, chipLabelJa: "月" }, "ja"), "月");
  assert.equal(groupLabel(short, "en"), "Best month", "the sheet and the menu keep the full name");
  assert.equal(chipLabel(month, "en"), "Month");
  assert.equal(chipLabel(month, "ja"), "月");
  assert.equal(chipLabel({ ...month, labelJa: undefined }, "ja"), "Month");
});

test("a group may be called by a word that every object has", () => {
  const made: FilterGroup = { id: "constructor", label: "Maker", options: [{ value: "a", label: "A" }] };
  assert.deepEqual({ ...cleanValue([made], {}) }, { constructor: [] });
});
