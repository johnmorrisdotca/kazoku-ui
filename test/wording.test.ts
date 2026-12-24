import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";
import { FAMILY, FAMILY_PITCH, FAMILY_WORDS } from "../src/family-template/index.mjs";
import { familyReadmeBlock } from "../src/family-readme/index.mjs";

interface Found {
  file: string;
  line: number;
  word: string;
  write: string;
}
const wording = (await import(new URL("../src/wording/index.mjs", import.meta.url).href)) as {
  WORDING: { find: string[]; write: string; unless?: string[] }[];
  proseOfMarkdown(text: string): string;
  proseOfScript(text: string): string;
  proseOfHtml(text: string): string;
  wordsIn(text: string): Found[];
  wordingOf(root: string): { found: Found[]; mistakes: string[]; error: boolean };
};
const { WORDING, proseOfHtml, proseOfMarkdown, proseOfScript, wordingOf, wordsIn } = wording;
const inMarkdown = (text: string): string[] => wordsIn(proseOfMarkdown(text)).map((one) => `${one.line}: ${one.word}`);

function withPackage<T>(files: Record<string, string>, use: (root: string) => T): T {
  const root = mkdtempSync(join(tmpdir(), "wording-"));
  try {
    for (const [path, text] of Object.entries({ "package.json": "{}", ...files })) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return use(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("a page with every listed word: each is found, with its line and what to write", () => {
  const words = WORDING.flatMap((entry) => entry.find.map((word) => ({ word, write: entry.write })));
  const page = words.map(({ word }) => `- The package ${word} here.`).join("\n");
  assert.deepEqual(wordsIn(proseOfMarkdown(page)), words.map((one, index) => ({ line: index + 1, ...one })));
});

test("a page that uses the same words correctly: nothing is found", () => {
  const page = `---
title: "Timing"
description: "How to avoid a race condition."
---

# Timing

Two requests can cause a race condition or a data race. Cache the seamless texture. The most powerful piece is the queen.
The package works out of the box. This is the quickest way to install it. If the server is down, you see "connection refused".
Git refuses to overwrite the file. The version says nothing about speed. The final was held today, and the parts are held together.

The error message is “The move was refused”. Call \`race()\` or [read about races](https://example.com/race), and see \`honest.js\`.
A race-day page, the file race.js and the address /race/ are names.

> We raced ten packages, a reader wrote.

\`\`\`js
const race = "The race is held to two laps";
\`\`\`

<!-- family:start (made by a script) -->
- A crossword race
<!-- family:end -->

## Data and credits

Photograph: “A Race”, from the book The Honest Race.

### Pictures

The honest race, 1908.
`;
  assert.deepEqual(inMarkdown(page), []);
});

test("Markdown: titles, descriptions, headings, tables, alt texts and links to other pages are read", () => {
  assert.deepEqual(inMarkdown('---\ntitle: "The race"\norder: 3\ndescription: An honest number\n---\n\n## Races\n\n| Speed | quicker |\n![A race](a.png) and [the race](other.md)\n<img alt="A rival">'), [
    "2: race", "4: honest", "7: Races", "9: quicker", "10: race", "10: race", "11: rival",
  ]);
  assert.deepEqual(inMarkdown("It runs them in\none go. It is\nheld to 90 degrees."), ["1: in one go", "3: held to"]);
  assert.deepEqual(inMarkdown("## Credits\n\nThe race.\n\n## Usage\n\nThe race."), ["7: race"]);
});

test("demo: the strings and the text of a page are read, code is not", () => {
  const script = `// The race starts here
import race from "./race.js";
const honest = { label: "Races", key: "race", text: "It refuses the move", css: "race{color:red}" };
const row = \`<p class="the race">\${race} The rival package</p>\`; /* held to */`;
  assert.deepEqual(wordsIn(proseOfScript(script)).map((one) => `${one.line}: ${one.word}`), ["3: Races", "3: refuses", "4: rival"]);
  const page = `<title>A race</title><style>.race { }</style>\n<button class="race" title="In one go">Mend it</button>\n<script>const race = "Say nothing here";</script>`;
  assert.deepEqual(wordsIn(proseOfHtml(page)).map((one) => `${one.line}: ${one.word}`), ["1: race", "2: In one go", "2: Mend", "3: Say nothing"]);
});

test("a package: the pages that are read, and the changelog only where it is not released", () => {
  const found = withPackage(
    {
      "package.json": JSON.stringify({ description: "An honest package", family: { wording: { pages: ["docs/RULES.md"] } } }),
      "README.md": "The race",
      "CHANGELOG.md": "# Changelog\n\n## [Unreleased]\n\n- The race\n\n## [1.0.0] - 2026-01-01\n\n- The old race",
      "docs/API.md": "The race",
      "docs/RULES.md": "The race",
      "docs/notes.md": "The race",
      "docs/guides/start.md": "The race",
      "docs/guides/ja/start.md": "The race",
      "demo/index.html": "The race",
      "demo/words.js": 'export const TITLE = "The race";',
    },
    (root) => wordingOf(root).found.map((one) => `${one.file}:${one.line}`),
  );
  assert.deepEqual(found, ["README.md:1", "docs/API.md:1", "docs/guides/start.md:1", "docs/RULES.md:1", "CHANGELOG.md:5", "package.json:1", "demo/index.html:1", "demo/words.js:1"]);
});

test("a package allows a word with a reason, and a wrong setting is a mistake", () => {
  const settings = (value: unknown) => ({ "package.json": JSON.stringify({ family: { wording: value } }), "README.md": "Two races, and an honest one." });
  const words = (value: unknown) => withPackage(settings(value), (root) => wordingOf(root).found.map((one) => one.word));
  assert.deepEqual(words({}), ["races", "honest"]);
  assert.deepEqual(words({ allow: { race: "Players race to empty their hand." } }), ["honest"]);
  assert.equal(withPackage(settings({ allow: { race: "Players race to empty their hand." } }), wordingOf).mistakes.length, 0);
  assert.match(withPackage(settings({ allow: { race: "yes" } }), wordingOf).mistakes[0] ?? "", /without a reason/);
  assert.match(withPackage(settings({ allow: { zebra: "It is an animal in the game." } }), wordingOf).mistakes[0] ?? "", /not on the list/);
  assert.match(withPackage(settings({ pages: ["docs/none.md"] }), wordingOf).mistakes[0] ?? "", /does not exist/);
});

test("the command warns, and fails only when the package asks for an error", () => {
  const cli = fileURLToPath(new URL("../src/wording/cli.mjs", import.meta.url));
  const run = (wordingSettings: unknown, readme: string) =>
    withPackage({ "package.json": JSON.stringify({ family: { wording: wordingSettings } }), "README.md": readme }, (root) => spawnSync(process.execPath, [cli, root], { encoding: "utf8" }));
  const warned = run({}, "The race");
  assert.equal(warned.status, 0);
  assert.match(warned.stdout, /^README\.md:1: "race" -> benchmark, compare\n\nWarning: 1 listed word\. /);
  assert.equal(run({ error: true }, "The race").status, 1);
  assert.equal(run({ error: true }, "The benchmark").status, 0);
  assert.equal(run({ allow: { race: "" } }, "The race").status, 1);
});

test("the texts that every package shows or copies have no listed word", () => {
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  for (const { id } of FAMILY) {
    const block = familyReadmeBlock(id).replace(/<!--.*?-->/g, "");
    assert.deepEqual(inMarkdown(block), [], id);
  }
  assert.deepEqual(wordsIn(Object.values(FAMILY_PITCH).join("\n")), []);
  assert.deepEqual(wordsIn(Object.values(FAMILY_WORDS.en).join("\n")), []);
  for (const page of ["templates/AGENTS.md", "templates/CODE-STYLE.md", "docs/agents-template.md", "docs/package-standard.md", "docs/site-languages.md", "docs/ux-guidelines.md", "docs/writing-style.md"]) assert.deepEqual(inMarkdown(read(page)), [], page);
});
