import assert from "node:assert/strict";
import { test } from "vitest";

import { activeChips, chipText, chosenText, cleanValue, cleanValues, countText, joinRange, optionMatches, optionOrder, panelToggle, rangeText, readAddress, readRange, splitRange, toggleValue, writeAddress, type FilterGroup } from "../src/filter-bar/model.ts";
import { WORDS } from "../src/filter-bar/words.ts";

const sky: FilterGroup = { id: "sky", label: "Sky", labelJa: "空", multiple: true, options: [{ value: "north", label: "North", labelJa: "北" }, { value: "south", label: "South" }] };
const show: FilterGroup = { id: "show", label: "Show", options: [{ value: "built", label: "Built" }, { value: "all", label: "All" }] };
const height: FilterGroup = { id: "height", label: "Height", labelJa: "高さ", multiple: true, range: { unit: "m" }, options: [{ value: "100-300", label: "100 to 300 m" }, { value: "tall", label: "Tall" }] };
const year: FilterGroup = { id: "year", label: "Year", labelJa: "年", range: { unitJa: "年" }, options: [] };
const groups = [sky, show, height, year];
const start = { sky: [], show: ["built"], height: [], year: [] };

test("a range value is read from from-to, from- and -to, and from nothing else", () => {
  assert.deepEqual(readRange("100-300"), { from: 100, to: 300 });
  assert.deepEqual(readRange("1980-"), { from: 1980 });
  assert.deepEqual(readRange("-99.5"), { to: 99.5 });
  assert.deepEqual(readRange("5-5"), { from: 5, to: 5 });
  for (const text of ["", "-", "5", "100..300", "a-b", "-5-", "1-2-3"]) assert.equal(readRange(text), null, text);
  assert.equal(readRange("300-100"), null, "a start above the end is not swapped");
  assert.deepEqual(splitRange("300-100"), ["300", "100"], "but its two halves can still be shown");
});

test("the two boxes make a range value, or say what is wrong", () => {
  assert.deepEqual(joinRange("100", "300"), { value: "100-300" });
  assert.deepEqual(joinRange(" 0100 ", ""), { value: "100-" });
  assert.deepEqual(joinRange("", "0"), { value: "-0" });
  assert.deepEqual(joinRange("", ""), { value: "" });
  assert.deepEqual(joinRange("300", "100"), { problem: "order" });
  assert.deepEqual(joinRange("-5", ""), { problem: "number" });
  assert.deepEqual(joinRange("", "?"), { problem: "number" });
  assert.deepEqual(joinRange("198", "", 4), { problem: "digits" });
  assert.deepEqual(joinRange("1985", "", 4), { value: "1985-" });
});

test("a group with a range keeps one value: an option or a range", () => {
  assert.deepEqual(cleanValues(height, ["tall", "100-300"]), ["tall"]);
  assert.deepEqual(cleanValues(height, ["nope", "0200-"]), ["200-"]);
  assert.deepEqual(cleanValues(height, ["300-100"]), []);
  assert.deepEqual(cleanValues(year, ["-1979"]), ["-1979"]);
  assert.deepEqual(toggleValue(height, ["200-"], "tall"), ["tall"], "multiple does not apply to a range");
  assert.deepEqual(cleanValue(groups, { year: ["1980-1999"] }).year, ["1980-1999"]);
});

test("a range is kept in the address as from-to, from- or -to", () => {
  const value = { sky: [], show: ["built"], height: ["100-"], year: ["-1979"] };
  assert.equal(writeAddress("?keep=1", groups, value, start), "?keep=1&height=100-&year=-1979");
  assert.deepEqual(readAddress(groups, "?height=100-&year=-1979"), { height: ["100-"], year: ["-1979"] });
  assert.deepEqual(readAddress(groups, "?year=2000-1900"), { year: [] });
});

test("a range in words, with the unit, in each language", () => {
  assert.equal(rangeText(height, "100-300", "en", WORDS.en), "100–300 m");
  assert.equal(rangeText(height, "100-", "en", WORDS.en), "≥ 100 m");
  assert.equal(rangeText(height, "-300", "ja", WORDS.ja), "〜300m");
  assert.equal(rangeText(year, "1980-1999", "ja", WORDS.ja), "1980〜1999年");
  assert.equal(rangeText(year, "1980-", "ja", WORDS.ja), "1980年〜");
  assert.equal(rangeText(year, "1980-", "en", WORDS.en), "≥ 1980");
  assert.equal(rangeText(year, "tall", "en", WORDS.en), "");
  assert.equal(chipText(height, ["200-"], "en", WORDS.en), "≥ 200 m");
  assert.equal(chipText(height, ["tall"], "en", WORDS.en), "Tall");
});

test("the panel's chips are the choices the page did not open with, one each, named with their group", () => {
  const value = { sky: ["north", "south"], show: ["built"], height: ["200-400"], year: [] };
  assert.deepEqual(activeChips(groups, value, start, "en").map((chip) => chip.text), ["Sky: North", "Sky: South", "Height: 200–400 m"]);
  assert.deepEqual(activeChips(groups, value, start, "ja").map((chip) => chip.text), ["空: 北", "空: South", "高さ: 200〜400m"]);
  assert.deepEqual(activeChips(groups, start, start, "en"), []);
});

test("pressing in the panel takes a choice off, and a group of one choice goes back to what the page opened with", () => {
  assert.deepEqual(panelToggle(sky, ["north"], "south"), ["north", "south"]);
  assert.deepEqual(panelToggle(sky, ["north"], "north", ["north"]), []);
  assert.deepEqual(panelToggle(show, ["built"], "all", ["built"]), ["all"]);
  assert.deepEqual(panelToggle(show, ["all"], "all", ["built"]), ["built"]);
  assert.deepEqual(panelToggle(show, ["built"], "built", ["built"]), ["built"]);
  assert.deepEqual(panelToggle(height, ["200-"], "200-"), []);
});

test("the count of matches, with and without a total", () => {
  assert.equal(countText(12, 340, WORDS.en), "12 of 340");
  assert.equal(countText(12, 340, WORDS.ja), "340件中12件");
  assert.equal(countText(0, undefined, WORDS.en), "Matches: 0");
  assert.equal(countText(undefined, 340, WORDS.en), "");
});

test("an option is found by its English name, its Japanese name or its value", () => {
  const north = { value: "n-1", label: "North", labelJa: "北" };
  for (const text of ["nor", " NORTH ", "北", "n-1", ""]) assert.equal(optionMatches(north, text), true, text);
  assert.equal(optionMatches(north, "south"), false);
});

test("options are listed by count only when the group asks and there are counts", () => {
  const four: FilterGroup = { id: "four", label: "Four", options: ["a", "b", "c", "d"].map((value) => ({ value, label: value })) };
  const counts = { a: 1, b: 5, d: 5 };
  assert.deepEqual(optionOrder(four, counts), ["a", "b", "c", "d"]);
  assert.deepEqual(optionOrder({ ...four, sort: "count" }, undefined), ["a", "b", "c", "d"]);
  assert.deepEqual(optionOrder({ ...four, sort: "count" }, counts), ["b", "d", "a", "c"], "equal counts keep the listed order");
});

test("the names of the chosen values, joined for the language", () => {
  assert.equal(chosenText(sky, ["north", "south"], "en"), "North, South");
  assert.equal(chosenText(sky, ["north", "south"], "ja"), "北、South");
  assert.equal(chosenText(sky, [], "en"), "");
});
