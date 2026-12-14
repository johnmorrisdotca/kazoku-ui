import assert from "node:assert/strict";
import { test } from "vitest";

import { chooseTab, COLLAPSED_PX, keepsKey, nextTab, squareIn, stepOf, subjectSize, tabsOf } from "../src/detail-view/detail.ts";
import { languageOf, WORDS, wordsFor } from "../src/detail-view/words.ts";

test("the tabs are the panels the page gives, named in the reader's language, with the ones marked off left out", () => {
  const panels = [{ tab: "about", label: "About", labelJa: "概要" }, { tab: "draw", label: "Draw" }, { id: "variants", label: "Variants", off: true }, { label: "No name" }, { id: "use", label: "Use", labelJa: "使う" }];
  assert.deepEqual(tabsOf(panels, "en"), [{ id: "about", label: "About" }, { id: "draw", label: "Draw" }, { id: "use", label: "Use" }]);
  assert.deepEqual(tabsOf(panels, "ja"), [{ id: "about", label: "概要" }, { id: "draw", label: "Draw" }, { id: "use", label: "使う" }]);
});

test("the tab asked for is shown if there is one, else the first", () => {
  assert.equal(chooseTab(["a", "b"], "b"), "b");
  assert.equal(chooseTab(["a", "b"], "z"), "a");
  assert.equal(chooseTab(["a", "b"], null), "a");
  assert.equal(chooseTab([], "a"), undefined);
});

test("the arrows, Home and End move between tabs, and the ends wrap", () => {
  const ids = ["a", "b", "c"];
  assert.equal(nextTab(ids, "a", "ArrowRight"), "b");
  assert.equal(nextTab(ids, "c", "ArrowRight"), "a");
  assert.equal(nextTab(ids, "a", "ArrowLeft"), "c");
  assert.equal(nextTab(ids, "b", "Home"), "a");
  assert.equal(nextTab(ids, "b", "End"), "c");
  assert.equal(nextTab(ids, "b", "x"), undefined);
  assert.equal(nextTab([], undefined, "Home"), undefined);
});

test("← and → step to the neighbouring item only when the page has one that way", () => {
  assert.equal(stepOf("ArrowLeft", { previous: true, next: true }), -1);
  assert.equal(stepOf("ArrowRight", { previous: true, next: true }), 1);
  assert.equal(stepOf("ArrowLeft", { previous: false, next: true }), undefined);
  assert.equal(stepOf("ArrowRight", { previous: true, next: false }), undefined);
  assert.equal(stepOf("a", { previous: true, next: true }), undefined);
});

test("a field, a slider or a tab keeps its keys, and so does a key with a modifier", () => {
  const inside = (selector: string) => ({ closest: (asked: string) => (asked.includes(selector) ? {} : null) });
  assert.equal(keepsKey(inside("input"), {}), true);
  assert.equal(keepsKey(inside("[role='slider']"), {}), true);
  assert.equal(keepsKey(inside("[role='tab']"), {}), true);
  assert.equal(keepsKey({ closest: () => null }, {}), false);
  assert.equal(keepsKey({ closest: () => null }, { metaKey: true }), true);
  assert.equal(keepsKey(null, {}), false);
});

test("on a phone the subject keeps its full size at the top and shrinks by what the page has scrolled, to the small size", () => {
  assert.equal(subjectSize(390, COLLAPSED_PX, 0), 390);
  assert.equal(subjectSize(390, COLLAPSED_PX, 100), 290);
  assert.equal(subjectSize(390, COLLAPSED_PX, 318), 72);
  assert.equal(subjectSize(390, COLLAPSED_PX, 5000), 72);
  assert.equal(subjectSize(390, COLLAPSED_PX, -20), 390);
  assert.equal(subjectSize(50, COLLAPSED_PX, 10), 50);
});

test("the subject's square is the smaller side less the padding, never below zero", () => {
  assert.equal(squareIn(768, 690, 16), 658);
  assert.equal(squareIn(390, 390), 390);
  assert.equal(squareIn(10, 10, 20), 0);
});

test("every label is in English and in Japanese, and Japanese is chosen by the page's lang", () => {
  assert.deepEqual(Object.keys(WORDS.en).sort(), Object.keys(WORDS.ja).sort());
  assert.deepEqual(Object.keys(WORDS.fr).sort(), Object.keys(WORDS.en).sort());
  for (const language of ["en", "ja", "fr"] as const) for (const value of Object.values(WORDS[language])) assert.ok(value.length > 0);
  assert.equal(languageOf("ja-JP"), "ja");
  assert.equal(languageOf("fr-CA"), "fr");
  assert.equal(languageOf("en-CA"), "en");
  assert.equal(wordsFor("ja", { close: "戻る" }).close, "戻る");
  assert.equal(wordsFor("en").next, "Next");
});
