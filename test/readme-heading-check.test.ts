// The two-language heading check that the family's README lint takes in (templates/readme-heading-check.mjs).
import assert from "node:assert/strict";
import { test } from "vitest";

interface Part { type: "prose" | "code"; text?: string; line: number }
const { bilingualHeadingFaults } = (await import(new URL("../templates/readme-heading-check.mjs", import.meta.url).href)) as { bilingualHeadingFaults(parts: Part[], properNames?: Set<string>): string[] };

const prose = (...lines: string[]): Part[] => [{ type: "prose", text: lines.join("\n"), line: 1 }];

test("two-language headings, the title, code headings and named proper names pass", () => {
  assert.deepEqual(bilingualHeadingFaults(prose("# Hata 旗", "## Features / 特長", "#### In 30 seconds / 30秒で始める", "### `hataSvg`", "## Mexican Train"), new Set(["Mexican Train"])), []);
});

test("a heading in one language, or the Japanese first, is named with its line and what to write", () => {
  const faults = bilingualHeadingFaults(prose("## Features", "#### Install", "## 特長 / Features"));
  assert.equal(faults.length, 3);
  assert.equal(faults[0], 'Line 1: write "Features" as "English / 日本語" with the English heading first.');
});

test("fenced code and generated blocks are not read", () => {
  const parts: Part[] = [{ type: "code", line: 1 }, ...prose("<!-- family:start (made by a script) -->", "## The family", "<!-- family:end -->")];
  assert.deepEqual(bilingualHeadingFaults(parts), []);
});
