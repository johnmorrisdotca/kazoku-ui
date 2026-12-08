import assert from "node:assert/strict";
import { test } from "node:test";
import { ruby } from "../src/ruby/index.ts";

test("puts an unsplit reading over the whole word", () => {
  assert.equal(ruby("大人", "おとな"), "<ruby>大人<rt>おとな</rt></ruby>");
});

test("pairs each kanji with its reading and leaves kana between runs", () => {
  assert.equal(ruby("火山", "かざん", [
    { char: "火", reading: "か" },
    { char: "山", reading: "ざん" },
  ]), "<ruby>火<rt>か</rt>山<rt>ざん</rt></ruby>");
  assert.equal(ruby("山の手", "やまのて", [
    { char: "山", reading: "やま" },
    { char: "の", reading: "の" },
    { char: "手", reading: "て" },
  ]), "<ruby>山<rt>やま</rt></ruby>の<ruby>手<rt>て</rt></ruby>");
});

test("uses the whole reading when parts are incomplete or do not reproduce the text", () => {
  const whole = "<ruby>大人<rt>おとな</rt></ruby>";
  assert.equal(ruby("大人", "おとな", [
    { char: "大", reading: "お" },
    { char: "人", reading: null },
  ]), whole);
  assert.equal(ruby("大人", "おとな", [{ char: "大", reading: "お" }]), whole);
  assert.equal(ruby("大人", "おとな", [{ char: "大人", reading: " " }]), whole);
});

test("keeps kana and text without readings plain", () => {
  assert.equal(ruby("ひらがな", "ひらがな"), "ひらがな");
  assert.equal(ruby("家紋", null), "家紋");
  assert.equal(ruby("家紋", " "), "家紋");
  assert.equal(ruby(""), "");
});

test("supports kanji outside the basic range and escapes all supplied text", () => {
  assert.equal(ruby("𠮷", "よし"), "<ruby>𠮷<rt>よし</rt></ruby>");
  assert.equal(ruby("<&>"), "&lt;&amp;&gt;");
  assert.equal(ruby("火<山", "<&>"), "<ruby>火&lt;山<rt>&lt;&amp;&gt;</rt></ruby>");
  assert.equal(ruby("火&山", "かざん", [
    { char: "火", reading: "<か>" },
    { char: "&", reading: "&" },
    { char: "山", reading: '"ざん"' },
  ]), "<ruby>火<rt>&lt;か&gt;</rt></ruby>&amp;<ruby>山<rt>&quot;ざん&quot;</rt></ruby>");
});
