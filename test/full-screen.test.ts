import assert from "node:assert/strict";
import { test } from "vitest";

import { FULL_MIN_WIDTH_PX, FULL_PART_ATTRIBUTE, fullCss } from "../src/full-screen/full.ts";
import { STYLES } from "../src/full-screen/styles.ts";
import { languageOf, WORDS, wordsFor } from "../src/full-screen/words.ts";

test("the part fills the window, and the choices keep the width the page asks for", () => {
  assert.ok(fullCss().includes(`[${FULL_PART_ATTRIBUTE}] { position: fixed; inset: 0;`));
  assert.ok(fullCss().includes("minmax(0, 1fr) min(34%, 26rem)"));
  assert.ok(fullCss({ side: "20rem" }).includes("minmax(0, 1fr) 20rem"));
});

test("a phone does not show the button", () => {
  assert.ok(STYLES.includes(`@media (max-width: ${FULL_MIN_WIDTH_PX - 1}px) { :host { display: none; } }`));
});

test("every label is in all three languages, and a page can change one", () => {
  for (const words of Object.values(WORDS)) assert.deepEqual(Object.keys(words).filter((key) => words[key as "open"]), ["open", "close"]);
  assert.equal(languageOf("ja-JP"), "ja");
  assert.equal(languageOf("fr-CA"), "fr");
  assert.equal(languageOf(null), "en");
  assert.deepEqual(wordsFor("en", { open: "Fill the window" }), { open: "Fill the window", close: "Exit full screen" });
});
