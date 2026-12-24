import assert from "node:assert/strict";
import { test } from "vitest";

const { tableOrder } = (await import(new URL("../src/docs-site/sort-tables.mjs", import.meta.url).href)) as {
  tableOrder(texts: string[], options?: { down?: boolean; language?: string }): number[];
};
const sorted = (texts: string[], options?: { down?: boolean; language?: string }): string[] => tableOrder(texts, options).map((at) => texts[at]!);

test("numbers sort by value, with their unit", () => {
  assert.deepEqual(sorted(["0.9 ms", "20 µs", "1,200 ns", "3 µs"]), ["1,200 ns", "3 µs", "20 µs", "0.9 ms"]);
  assert.deepEqual(sorted(["1.2 MB", "900 kB", "21 KB"], { down: true }), ["1.2 MB", "900 kB", "21 KB"]);
  assert.deepEqual(sorted(["10,000 words", "100 words", "1,000 words"]), ["100 words", "1,000 words", "10,000 words"]);
  assert.deepEqual(sorted(["−3", "2", "-10"]), ["-10", "−3", "2"]);
  assert.deepEqual(sorted(["12文字", "4文字", "約 8文字"], { language: "ja" }), ["4文字", "約 8文字", "12文字"]);
});

test("slower is below about the same, and faster above it, in both languages", () => {
  assert.deepEqual(sorted(["1.5× faster", "3× slower", "about the same", "1.2× slower"]), ["3× slower", "1.2× slower", "about the same", "1.5× faster"]);
  assert.deepEqual(sorted(["1.5 倍速い", "3 倍遅い", "ほぼ同じ", "1.2 倍遅い"], { language: "ja" }), ["3 倍遅い", "1.2 倍遅い", "ほぼ同じ", "1.5 倍速い"]);
});

test("empty cells and dashes come last, up and down, after any words among the numbers", () => {
  assert.deepEqual(sorted(["–", "5", "", "not measured", "2"]), ["2", "5", "not measured", "–", ""]);
  assert.deepEqual(sorted(["–", "5", "", "not measured", "2"], { down: true }), ["5", "2", "not measured", "–", ""]);
});

test("text sorts as people list it, and versions and names with digits are text", () => {
  assert.deepEqual(sorted(["pan-zoom", "Menu", "clock"]), ["clock", "Menu", "pan-zoom"]);
  assert.deepEqual(sorted(["1.10.2", "1.9.0", "1.2.11"]), ["1.2.11", "1.9.0", "1.10.2"]);
  assert.deepEqual(sorted(["3D view", "2D view", "10D view"]), ["2D view", "3D view", "10D view"]);
});

test("equal cells keep the order they were written in, up and down", () => {
  assert.deepEqual(tableOrder(["2", "1", "2", "1"]), [1, 3, 0, 2]);
  assert.deepEqual(tableOrder(["2", "1", "2", "1"], { down: true }), [0, 2, 1, 3]);
});
