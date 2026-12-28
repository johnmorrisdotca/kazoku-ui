import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "vitest";

type Link = { href: string; say: string; group?: string; also?: string[] };
const template = (await import(new URL("../src/family-template/index.mjs", import.meta.url).href)) as {
  FAMILY: { id: string }[];
  FAMILY_TEMPLATE_VERSION: string;
  familyHeader(options: { id: string; links?: Link[]; current?: string; settings?: { say: string; html: string }[] }): string;
  familyFooter(options: { id: string }): string;
};
const readme = (await import(new URL("../src/family-readme/index.mjs", import.meta.url).href)) as {
  familyReadmeBlock(id: string): string;
  withFamilyBlock(text: string, id: string): string | null;
  familyBlockOf(text: string): string | null;
};
const style = (await import(new URL("../src/family-style/index.mjs", import.meta.url).href)) as { familyCssPath(): string; copyFamilyCss(folder: string): string };

// The header kamon-crests needs: seven page tabs, a Resources list, and a setting of its own inside the Menu.
const TABS: Link[] = [
  { href: "./", say: "demo" },
  { href: "search.html", say: "search" },
  { href: "build/", say: "build" },
  { href: "api.html", say: "api" },
  { href: "docs.html", say: "docs", group: "resources" },
  { href: "coverage/", say: "coverage", group: "resources" },
  { href: "contribute.html", say: "contribute", group: "resources" },
];

test("the header holds page tabs, the current one marked, a Resources list and one Menu", () => {
  const html = template.familyHeader({ id: "hata", links: TABS, current: "coverage/" });
  assert.equal((html.match(/<nav>/g) ?? []).length, 1);
  assert.equal((html.match(/<kazoku-menu which="menu"/g) ?? []).length, 1);
  assert.match(html, /<kazoku-menu which="resources" aria-current="page">/, "the Resources button is the current page when one of its links is");
  for (const say of ["demo", "search", "build", "api", "docs", "coverage", "contribute"]) assert.ok(html.includes(`data-say="${say}"`), say);
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 2, "the link and the Resources button that holds it");
  assert.equal(template.familyHeader({ id: "hata", links: TABS, current: "search.html" }).match(/<a [^>]*aria-current="page"/g)?.length, 1);
});

test("a package's own settings go inside the Menu, between the cloth and the theme", () => {
  const html = template.familyHeader({ id: "hata", settings: [{ say: "density", html: '<button type="button" data-density>Dense</button>' }] });
  const own = html.indexOf('data-say="density"');
  assert.ok(html.indexOf('data-say="cloth"') < own && own < html.indexOf('data-say="menu_theme"'));
  assert.ok(html.indexOf('<kazoku-menu which="menu"') < own && own < html.indexOf("</kazoku-menu>", html.indexOf('which="menu"')));
  assert.equal(template.familyHeader({ id: "hata" }), template.familyHeader({ id: "hata", settings: [] }), "no settings is the header as it was");
  assert.match(html, /<kazoku-language-picker languages="en ja" address storage="hata\.page\.lang"><\/kazoku-language-picker>\s*<kazoku-menu which="menu"/, "the picker is in the header beside the Menu, in its default form");
});

test("every package has a slogan of its own, one sentence that fits a phone in two or three lines", () => {
  const { FAMILY_SLOGAN } = template as unknown as { FAMILY_SLOGAN: Record<string, string> };
  const slogans = template.FAMILY.map(({ id }) => [id, FAMILY_SLOGAN[id] ?? ""] as const);
  assert.deepEqual(slogans.filter(([, slogan]) => !slogan).map(([id]) => id), [], "packages without a slogan");
  assert.equal(new Set(slogans.map(([, slogan]) => slogan)).size, slogans.length);
  for (const [id, slogan] of slogans) assert.ok(slogan.length <= 60 && /[.?]$/.test(slogan), id);
});

test("the header has the name, then the slogan, then the pitch", () => {
  const html = template.familyHeader({ id: "hata" });
  const places = ["<h1>", 'data-say="slogan"', 'data-say="pitch"', 'data-say="name"'].map((part) => html.indexOf(part));
  assert.ok(places[0] > 0);
  assert.deepEqual(places, [...places].sort((a, b) => a - b));
});

test("the footer marks the package being read, and no id is listed twice in FAMILY", () => {
  assert.equal(template.familyFooter({ id: "chizu" }).match(/aria-current="page"/g)?.length, 1);
  assert.equal(new Set(template.FAMILY.map((one) => one.id)).size, template.FAMILY.length);
  assert.throws(() => template.familyFooter({ id: "no-such-package" }), /not in the family/);
});

test("the family list in the footer links only to the packages' own sites", () => {
  const list = template.familyFooter({ id: "kirimoji" }).split('<span class="family">')[1];
  for (const [, href] of list.matchAll(/<a href="([^"]*)"/g)) assert.match(href, /^https:\/\/(johnmorrisdotca|spxis)\.github\.io\//);
});

test("the footer carries the copyright line after the licence link", () => {
  assert.match(template.familyFooter({ id: "hata" }), /data-say="licence"><\/a> © John Morris<\/span>/);
});

test("an application of the family has no npm pill and no install line, and says where it runs", () => {
  const { FAMILY_APPS, FAMILY_WORDS } = template as unknown as { FAMILY_APPS: string[]; FAMILY_WORDS: Record<"en" | "ja", Record<string, string>> };
  for (const id of FAMILY_APPS) {
    assert.doesNotMatch(template.familyHeader({ id }), /npmjs\.com/);
    const footer = template.familyFooter({ id });
    assert.doesNotMatch(footer, /npm install|Not on npm/);
    assert.match(footer, /<span data-say="app"><\/span> · <a href=/);
    assert.doesNotMatch(readme.familyReadmeBlock(id), new RegExp(`\\/${id}\\)[^\\n]*Not on npm`));
  }
  assert.ok(FAMILY_WORDS.en.app && FAMILY_WORDS.ja.app);
  assert.match(template.familyFooter({ id: "hata" }), /npm install @johnmorrisdotca\/hata/);
});

test("the README block is written from the list, found again, and replaced between its markers", () => {
  const block = readme.familyReadmeBlock("hata");
  assert.match(block, /^<!-- family:start/);
  assert.match(block, /Hata is one of a family [^\n]+\[See them all\]\(https:\/\/johnmorrisdotca\.github\.io\/\)\.\n[^\n]+\n\nHata は、[^\n]+\[一覧ページ\]\(https:\/\/johnmorrisdotca\.github\.io\/\)/);
  assert.doesNotMatch(block, /one of [a-z-]+ packages|All (?!the )[a-z-]+ demos|\d 個の(パッケージ|デモ)/, "no number of packages, which would go out of date");
  assert.match(block, /\*\*Games — board \/ ボードゲーム\*\*/);
  assert.match(block, /flags as SVG\.\n {2}SVG の旗。/);
  assert.match(block, /\*\*This package is Hata\.\*\*[^\n]+\n\n\*\*このパッケージは Hata です。\*\*/);
  const text = `# Hata\n\n## Features / 特長\n\n## The family\n\n${block.replace("Hata is one", "old text is one")}\n\n## Licence\n`;
  const next = `# Hata\n\n## Features / 特長\n\n## The family / ファミリー\n\n${block}\n\n## Licence\n`;
  assert.equal(readme.familyBlockOf(text)?.includes("old text"), true);
  assert.equal(readme.withFamilyBlock(text, "hata"), next);
  assert.equal(readme.withFamilyBlock(next, "hata"), next);
  assert.equal(readme.withFamilyBlock(text.replace("## The family", "### The family"), "hata"), next.replace("## The family", "### The family"));
  const english = `# Hata\n\n## Features\n\n## The family\n\n${block}\n\n## Licence\n`;
  assert.equal(readme.withFamilyBlock(english, "hata"), english, "an English-only README keeps its heading");
  assert.equal(readme.withFamilyBlock("# No markers\n", "hata"), null);
});

test("the README block stays short: every package's README carries it, and a README has a size budget", () => {
  const block = readme.familyReadmeBlock("hata");
  const listed = template.FAMILY.length + Object.keys(FAMILY_SECOND_GROUP).length;
  assert.ok(block.length < listed * 187, `the bilingual block is ${block.length} characters`);
  assert.equal(block.match(/\]\(https:\/\/github\.com\/[^/)]+\/[^)]+\)/g)?.length, listed, "one repository link for each listing");
  const { familySite, familyRepo } = template as unknown as Record<"familySite" | "familyRepo", (id: string) => string>;
  const demos = (template.FAMILY as { id: string }[]).filter((one) => familySite(one.id) !== familyRepo(one.id));
  const twice = demos.filter((one) => FAMILY_SECOND_GROUP[one.id] !== undefined);
  assert.equal(block.match(/\[demo\]\(/g)?.length, demos.length + twice.length, "one demo link for each listing of a package with a demo site");
  assert.equal(block.match(/^- .*\n {2}.*[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}].*。$/gmu)?.length, listed, "one Japanese continuation each");
});

test("every name in the family's list is a title, never the slug", () => {
  const names = template.FAMILY as { id: string; name: string }[];
  assert.deepEqual(names.filter((one) => one.name === one.id || /^\p{Ll}/u.test(one.name) || one.name.includes("-")).map((one) => one.name), []);
});

test("family.css is one file: its path is the file the subpath names, and copying it puts it beside the pages", () => {
  const css = readFileSync(style.familyCssPath(), "utf8");
  assert.match(css, /^\/\*\n \* family\.css: the one look/);
  for (const needle of ["--page:", ".fam-button", ".fam-seg", ".fam-felt", "kazoku-menu", ".fam-menu-row", 'nav a[aria-current="page"]', ".lang button"]) assert.ok(css.includes(needle), needle);
  const folder = mkdtempSync(join(tmpdir(), "family-css-"));
  try {
    const copy = style.copyFamilyCss(join(folder, "site"));
    assert.equal(readFileSync(copy, "utf8"), css);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("familyMissing names a published package the list lacks, and excuses the library itself", async () => {
  const { familyMissing } = await import("../src/family-template/index.mjs");
  assert.deepEqual(familyMissing(["@johnmorrisdotca/kazoku-ui", "@johnmorrisdotca/nanori"]), []);
  assert.deepEqual(familyMissing(["@johnmorrisdotca/nanori", "@johnmorrisdotca/new-thing"]), ["new-thing"]);
});

type Groups = { id: string; members: string[] }[];
const { FAMILY_GROUPS, FAMILY_SECOND_GROUP, familyGroupsFor } = template as unknown as { FAMILY_GROUPS: Groups; FAMILY_SECOND_GROUP: Record<string, string>; familyGroupsFor(id: string): Groups };
const groupIds = (groups: Groups): string[] => groups.map((group) => group.id);

test("every package is in one or two groups, and FAMILY lists them in the order of their main groups", () => {
  const main = FAMILY_GROUPS.flatMap((group) => group.members.filter((id) => FAMILY_SECOND_GROUP[id] !== group.id));
  assert.deepEqual(main, template.FAMILY.map((one) => one.id));
  const all = FAMILY_GROUPS.flatMap((group) => group.members);
  assert.deepEqual(all.filter((id) => !main.includes(id)), [], "no member without a row in FAMILY");
  for (const { id } of template.FAMILY) assert.equal(all.filter((member) => member === id).length, FAMILY_SECOND_GROUP[id] === undefined ? 1 : 2, id);
  for (const [id, second] of Object.entries(FAMILY_SECOND_GROUP)) assert.ok(FAMILY_GROUPS.find((group) => group.id === second)?.members.includes(id), `${id} is listed in ${second}`);
  for (const group of FAMILY_GROUPS) assert.deepEqual(group.members, [...group.members].sort(), group.id);
  for (const group of FAMILY_GROUPS) assert.ok(group.members.length > 1, `${group.id} has one member`);
});

test("a package's own groups come first, and the rest keep the default order", () => {
  const usual = groupIds(FAMILY_GROUPS);
  assert.deepEqual(usual.slice(0, 3), ["text", "developer", "geography"]);
  const first = (own: string[]): string[] => [...own, ...usual.filter((id) => !own.includes(id))];
  assert.deepEqual(groupIds(familyGroupsFor("sugoroku")), first(["board"]), "one group");
  assert.deepEqual(groupIds(familyGroupsFor("kirimoji")), first(["text", "language"]), "two groups");
  assert.deepEqual(groupIds(familyGroupsFor("tane")), first(["random", "developer"]), "the main group first, though the second comes before it by default");
  assert.deepEqual(groupIds(familyGroupsFor("kamon-font")), first(["fonts", "icons"]), "the main group first");
  assert.deepEqual(groupIds(familyGroupsFor("no-such-package")), usual, "an unknown id");
  assert.deepEqual(groupIds(FAMILY_GROUPS), usual, "the list itself is not reordered");
});

test("the footer and the README block start with the package's groups, and mark it in both", () => {
  const footer = template.familyFooter({ id: "kirimoji" });
  assert.deepEqual([...footer.matchAll(/data-say="family_([a-z]+)"/g)].map((found) => found[1]), groupIds(familyGroupsFor("kirimoji")));
  assert.equal(footer.match(/<a href="[^"]*\/kirimoji\/" aria-current="page"/g)?.length, 2);
  assert.match(readme.familyReadmeBlock("kirimoji"), /\n\*\*Text tools [^\n]+\n\n(- [^\n]+\n {2}[^\n]+\n)+\n\*\*Language /);
});

// The family's light text colours are read as WCAG's contrast ratio against the grounds they sit on, so the light palette cannot slip below AA for normal text.
const ratio = (a: string, b: string): number => {
  const light = (hex: string): number => {
    const [r, g, bl] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

test("family.css's muted text is at least 4.5:1 on the page and the surface, in the light palette and the dark", () => {
  const css = readFileSync(style.familyCssPath(), "utf8");
  const palettes = [...css.matchAll(/--page: (#[0-9a-f]{6}); --ink: #[0-9a-f]{6}; --muted: (#[0-9a-f]{6});[^}]*?--surface: (#[0-9a-f]{6});/g)];
  assert.equal(palettes.length, 3, "the light palette and the dark one twice");
  for (const [, page, muted, surface] of palettes) {
    assert.ok(ratio(muted!, page!) >= 4.5, `${muted} on ${page} is ${ratio(muted!, page!).toFixed(2)}`);
    assert.ok(ratio(muted!, surface!) >= 4.5, `${muted} on ${surface} is ${ratio(muted!, surface!).toFixed(2)}`);
  }
});

test("a package that is not MIT says so in its footer and its README block", async () => {
  const readme = await import("../src/family-readme/index.mjs");
  assert.ok(template.familyFooter({ id: "asanova" }).includes('/asanova/blob/main/OFL.txt">OFL 1.1</a>'));
  assert.ok(readme.familyReadmeBlock("asanova").includes("Asanova is under OFL 1.1"));
  assert.ok(template.familyFooter({ id: "kuni" }).includes('/kuni/blob/main/LICENSE" data-say="licence">'));
});

test("the colours worked out from a page's own keep their hue", () => {
  // A pale colour read back through oklch() has no hue in Chromium 159, and is then drawn pink.
  const parts = readFileSync(new URL("../src/shared/base.ts", import.meta.url), "utf8");
  for (const css of [readFileSync(style.familyCssPath(), "utf8"), parts]) {
    assert.ok(css.includes("oklab(from "));
    assert.ok(!css.includes("oklch(from "));
  }
});
