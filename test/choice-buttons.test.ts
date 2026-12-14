import assert from "node:assert/strict";
import { test } from "vitest";

import { CHOICE_ADDRESS_KEY, labelOf, LAYOUTS, moveChoice, parseLayout, parseOptions, pickValue, startValue } from "../src/choice-buttons/choices.ts";
import { WORDS, languageOf, wordsFor } from "../src/choice-buttons/words.ts";
import { applyParams, readParam } from "../src/address-state/address.ts";

const VIEW = parseOptions([{ value: "2d", label: "2D" }, { value: "3d", label: "3D", labelJa: "3次元" }]);

test("the options are the items with a value, each once, labelled by the value when they say nothing", () => {
  assert.deepEqual(parseOptions([{ value: "2d", label: "2D" }, { value: "2d", label: "again" }, { value: "" }, { label: "no value" }, null, "text", { value: 3 }]), [
    { value: "2d", label: "2D" },
    { value: "3", label: "3" },
  ]);
  assert.deepEqual(parseOptions([{ value: "a", label: "  Alpha ", labelJa: " アルファ ", icon: "<svg/>" }]), [{ value: "a", label: "Alpha", labelJa: "アルファ", icon: "<svg/>" }]);
  assert.deepEqual(parseOptions([{ value: "a", label: " ", labelJa: "", icon: " " }]), [{ value: "a", label: "a" }]);
  assert.deepEqual(parseOptions(null), []);
  assert.deepEqual(parseOptions(undefined), []);
});

test("a button says the Japanese label in Japanese where there is one, else the English", () => {
  assert.equal(labelOf(VIEW[1] as (typeof VIEW)[number], "ja"), "3次元");
  assert.equal(labelOf(VIEW[1] as (typeof VIEW)[number], "en"), "3D");
  assert.equal(labelOf(VIEW[0] as (typeof VIEW)[number], "ja"), "2D");
});

test("the start is the value named if it is an option, else the first option's", () => {
  assert.equal(pickValue("3d", VIEW), "3d");
  assert.equal(pickValue("4d", VIEW), undefined);
  assert.equal(pickValue("3D", VIEW), undefined, "values are exact");
  assert.equal(pickValue(null, VIEW), undefined);
  assert.equal(startValue("3d", VIEW), "3d");
  assert.equal(startValue("nope", VIEW), "2d");
  assert.equal(startValue(null, VIEW), "2d");
  assert.equal(startValue("x", []), "");
});

test("the arrow keys go round the options as radio buttons do, Home and End go to the ends", () => {
  const values = ["a", "b", "c"];
  assert.equal(moveChoice("ArrowRight", values, "a"), "b");
  assert.equal(moveChoice("ArrowDown", values, "b"), "c");
  assert.equal(moveChoice("ArrowRight", values, "c"), "a");
  assert.equal(moveChoice("ArrowLeft", values, "a"), "c");
  assert.equal(moveChoice("ArrowUp", values, "c"), "b");
  assert.equal(moveChoice("Home", values, "c"), "a");
  assert.equal(moveChoice("End", values, "a"), "c");
  assert.equal(moveChoice("ArrowRight", values, "gone"), "b", "a choice that is no option moves from the first");
  assert.equal(moveChoice("Enter", values, "a"), undefined);
  assert.equal(moveChoice("toString", values, "a"), undefined);
  assert.equal(moveChoice("ArrowRight", [], ""), undefined);
  assert.equal(moveChoice("ArrowRight", ["only"], "only"), "only");
});

test("the layout is tiles where it says so, else a row", () => {
  assert.deepEqual([...LAYOUTS], ["row", "tiles"]);
  assert.equal(parseLayout("tiles"), "tiles");
  assert.equal(parseLayout(" Tiles "), "tiles");
  assert.equal(parseLayout("row"), "row");
  assert.equal(parseLayout("grid"), "row");
  assert.equal(parseLayout(null), "row");
});

test("the choice goes in the address under its key, leaves it at the start, and a reload reads it back", () => {
  assert.equal(CHOICE_ADDRESS_KEY, "choice");
  const start = "2d";
  let search = "?keep=1";
  search = applyParams(search, { view: "3d" }, { view: start });
  assert.equal(search, "?keep=1&view=3d");
  assert.equal(pickValue(readParam("view", search), VIEW), "3d");
  search = applyParams(search, { view: "2d" }, { view: start });
  assert.equal(search, "?keep=1", "the start leaves the address plain");
  assert.equal(pickValue(readParam("view", search), VIEW), undefined);
  assert.equal(pickValue(readParam("view", "?view=5d"), VIEW), undefined, "an address that names no option is ignored");
});

test("the labels are in both languages, every key in each", () => {
  assert.deepEqual(Object.keys(WORDS.en).sort(), Object.keys(WORDS.ja).sort());
  assert.deepEqual(Object.keys(WORDS.fr).sort(), Object.keys(WORDS.en).sort());
  for (const language of ["en", "ja"] as const) {
    for (const [key, text] of Object.entries(WORDS[language])) assert.ok(text.trim() !== "", `${language}.${key} is empty`);
  }
  assert.equal(WORDS.en.group, "Choice");
  assert.equal(WORDS.ja.group, "選択");
  assert.equal(languageOf("ja-JP"), "ja");
  assert.equal(languageOf("fr-CA"), "fr");
  assert.equal(languageOf("en-CA"), "en");
  assert.equal(wordsFor("en", { group: "View" }).group, "View");
});
