import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "vitest";

type Link = { href: string; say: string; group?: string; also?: string[] };
const template = (await import(new URL("../src/family-template/index.mjs", import.meta.url).href)) as {
  FAMILY: { id: string }[];
  FAMILY_TEMPLATE_VERSION: string;
  familyHeader(options: { id: string; links?: Link[]; current?: string; settings?: { say: string; html: string }[] }): string;
  familyFooter(options: { id: string; credits?: string; creditsJa?: string; creditsHref?: string }): string;
  familyTabs(options: { id: string; panels: Record<string, string>; own?: { id: string; en: string; ja: string }[]; paths?: boolean }): string;
  withFamilyTabs(html: string, options: { id: string; docs?: string | null; paths?: boolean }): string;
  familyTabPages(html: string): { tab: string; path: string; html: string }[];
  familyUse(options: { id: string; html?: string; api?: string }): string;
  FAMILY_SCRIPT: string;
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
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 3, "the link, the Resources button that holds it, and the Menu's copy for a phone");
  assert.equal(template.familyHeader({ id: "hata", links: TABS, current: "search.html" }).match(/<a [^>]*aria-current="page"/g)?.length, 2, "the link and the Menu's copy of it");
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
  const places = ["<h1>", 'class="slogan"', 'data-say="pitch"', 'data-say="name"'].map((part) => html.indexOf(part));
  assert.ok(places[0] > 0);
  assert.deepEqual(places, [...places].sort((a, b) => a - b));
});

const CREDITS = "Drawn from public-domain sources.";

test("the footer lists every package once, marks the one being read, and has no line for a package's own page to add", () => {
  const html = template.familyFooter({ id: "chizu", credits: CREDITS });
  assert.equal(html.match(/aria-current="page"/g)?.length, 1);
  assert.equal(html.match(/<li>/g)?.length, template.FAMILY.length);
  assert.equal(new Set(template.FAMILY.map((one) => one.id)).size, template.FAMILY.length);
  assert.throws(() => template.familyFooter({ id: "no-such-package", credits: CREDITS }), /not in the family/);
});

test("the footer's links to packages go to their own sites, and each kind to the page of every package", () => {
  const list = template.familyFooter({ id: "kirimoji", credits: CREDITS }).split("<nav")[1]!.split("</nav>")[0]!;
  for (const [, href] of list.matchAll(/<li><a href="([^"]*)"/g)) assert.match(href!, /^https:\/\/(johnmorrisdotca|spxis)\.github\.io\/[\w-]+\/$/);
  assert.deepEqual([...list.matchAll(/class="fam-kind" href="https:\/\/johnmorrisdotca\.github\.io\/#(\w+)"/g)].map((kind) => kind[1]), ["games", "drawings", "lookups", "text", "fonts", "space", "developer"]);
  assert.match(list, /href="[^"]*#text" aria-current="true">/);
  assert.equal(list.match(/>You are here</g)?.length, 1);
});

test("the footer needs the credits, and shows them with the data page's link, the licence and the copyright line", () => {
  assert.throws(() => template.familyFooter({ id: "hata" }), /no credits/);
  const html = template.familyFooter({ id: "hata", credits: 'Flags & "arms"', creditsJa: "旗と紋章", creditsHref: "credits.html" });
  assert.match(html, /data-text-en="Flags &amp; &quot;arms&quot;" data-text-ja="旗と紋章">Flags &amp; /);
  assert.match(html, /<div class="fam-end"><span>© John Morris<\/span><a href="[^"]*LICENSE"[^>]*>MIT licence<\/a><a href="credits\.html"[^>]*>Data and credits<\/a>/);
  assert.match(template.familyFooter({ id: "dotastra", credits: CREDITS }), />OFL[^<]* licence<\/a>/);
  assert.doesNotMatch(template.familyFooter({ id: "hata", creditsHref: "credits.html" }), />Credits<\/h2>/);
});

test("a long Japanese name stands in two lines that make up the whole name", () => {
  for (const { kana, mark } of template.FAMILY as unknown as { kana: string; mark?: string[] }[]) {
    if (mark !== undefined) assert.equal(mark.join(""), kana);
    assert.ok(Math.max(...(mark ?? [kana]).map((line) => line.length)) <= 7, `${kana} needs a mark of two lines`);
  }
});

test("a site has its kind's tabs in order, the first one open, and each tab names its content", () => {
  const html = template.familyTabs({ id: "tsunagi", panels: { play: "<b>board</b>", how: "<p>rules</p>", use: template.familyUse({ id: "tsunagi" }) } });
  assert.deepEqual([...html.matchAll(/role="tab" id="tab-(\w+)"/g)].map((tab) => tab[1]), ["play", "how", "more", "use"]);
  assert.equal(html.match(/aria-selected="true"/g)?.length, 1);
  assert.equal(html.match(/role="tabpanel"[^>]* hidden>/g)?.length, 3);
  assert.match(html, />More games<\/a>/);
  for (const heading of ["Board", "Cards and tiles", "Puzzles", "Dice"]) assert.ok(html.includes(`>${heading}</h2>`), heading);
  assert.equal(html.match(/loading="lazy"/g)?.length, 19, "one picture for each game");
});

const SOURCE = `<html><head>\n    <title>Tsunagi</title>\n    <meta property="og:title" content="Tsunagi" /></head><body><!--family:tabs-->\n<!--tab:play-->\n<p>board</p>\n<!--tab:how-->\n<p>rules</p>\n<!--/family:tabs--></body></html>`;

test("with paths, each tab but the first has a page of its own, opened on it, with its own title", () => {
  const front = template.withFamilyTabs(SOURCE, { id: "tsunagi", paths: true });
  assert.deepEqual([...front.matchAll(/role="tab" id="tab-\w+" href="([^"]+)"/g)].map((tab) => tab[1]), ["./", "how/", "more/", "use/"]);
  assert.match(front, /<head>\s*<base href="\.\/" \/>/);
  const pages = template.familyTabPages(front);
  assert.deepEqual(pages.map(({ path }) => path), ["how/", "more/", "use/"]);
  for (const { tab, html } of pages) {
    assert.match(html, /<base href="\.\.\/" \/>/);
    assert.deepEqual([...html.matchAll(/id="tab-(\w+)"[^>]*aria-selected="true"/g)].map((one) => one[1]), [tab]);
    assert.deepEqual([...html.matchAll(/role="tabpanel" id="(\w+)" aria-labelledby="[^"]*">/g)].map((one) => one[1]), [tab], "only its own content is shown");
    assert.equal(html.match(/tabindex="-1"/g)?.length, 3);
  }
  assert.match(pages[0].html, /<title>How to play · Tsunagi<\/title>/);
  assert.match(pages[1].html, /<meta property="og:title" content="More games · Tsunagi" \/>/);
});

test("tabs keep their # addresses unless paths are asked for, and pages need paths", () => {
  const front = template.withFamilyTabs(SOURCE, { id: "tsunagi" });
  assert.match(front, /href="#how"/);
  assert.doesNotMatch(front, /<base/);
  assert.throws(() => template.familyTabPages(front), /have no paths/);
  assert.throws(() => template.withFamilyTabs(SOURCE.replace("<head>", `<head><base href="/" />`), { id: "tsunagi", paths: true }), /without a <base>/);
});

test("a tab without content stops the build, unless the kind allows it", () => {
  assert.throws(() => template.familyTabs({ id: "tsunagi", panels: { play: "x", use: "x" } }), /nothing for its "How to play" tab/);
  assert.throws(() => template.familyTabs({ id: "tsunagi", panels: { play: "x", how: "x", use: "x", lookup: "x" } }), /"lookup", which is not a tab/);
  assert.doesNotMatch(template.familyTabs({ id: "dokokana", panels: { try: "x", works: "x", use: "x" } }), /id="tab-compare"/);
});

test("a site's own views come before the tab with the rest of its kind", () => {
  const html = template.familyTabs({ id: "wakusei-planets", own: [{ id: "planets", en: "Planets", ja: "惑星" }], panels: { planets: "x", use: "x" } });
  assert.deepEqual([...html.matchAll(/role="tab" id="tab-(\w+)"/g)].map((tab) => tab[1]), ["planets", "more", "use"]);
});

test("an application of the family is started with npx, not installed, and says where it runs", () => {
  const { FAMILY_APPS } = template as unknown as { FAMILY_APPS: string[] };
  for (const id of FAMILY_APPS) {
    assert.match(template.familyHeader({ id }), new RegExp(`npmjs\\.com/package/@johnmorrisdotca/${id}"`));
    assert.doesNotMatch(template.familyUse({ id }), /npm install|Not on npm/);
    assert.match(template.familyUse({ id }), new RegExp(`data-family-copy="npx @johnmorrisdotca/${id}"`));
    assert.match(template.familyUse({ id }), /runs on your own computer/);
    assert.doesNotMatch(readme.familyReadmeBlock(id), new RegExp(`\\/${id}\\)[^\\n]*Not on npm`));
  }
  assert.match(template.familyUse({ id: "hata" }), /npm install @johnmorrisdotca\/hata/);
  // A page may have copy buttons of its own with data-copy: the shared script leaves them alone.
  assert.match(template.familyUse({ id: "hata" }), /data-family-copy="npm install @johnmorrisdotca\/hata"/);
  assert.doesNotMatch(template.FAMILY_SCRIPT, /data-copy/);
});

test("the shared script is valid JavaScript", () => {
  assert.doesNotThrow(() => new Function(template.FAMILY_SCRIPT));
});

test("the README block is written from the list, found again, and replaced between its markers", () => {
  const block = readme.familyReadmeBlock("hata");
  assert.match(block, /^<!-- family:start/);
  assert.match(block, /Hata is one of a family [^\n]+\[See them all\]\(https:\/\/johnmorrisdotca\.github\.io\/\)\.\n[^\n]+\n\nHata は、[^\n]+\[一覧ページ\]\(https:\/\/johnmorrisdotca\.github\.io\/\)/);
  assert.doesNotMatch(block, /one of [a-z-]+ packages|All (?!the )[a-z-]+ demos|\d 個の(パッケージ|デモ)/, "no number of packages, which would go out of date");
  assert.match(block, /\*\*Games \/ ゲーム\*\*/);
  assert.match(block, /\*\*\[Hata\]\([^)]+\)\*\* 旗 \| Flags as SVG<br>SVG の旗 \| \[Demo\]\([^)]+\) \|/, "the package's own row is bold");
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
  const listed = template.FAMILY.length;
  assert.ok(block.length < listed * 300, `the bilingual block is ${block.length} characters`);
  assert.equal(block.match(/\]\(https:\/\/github\.com\/[^/)]+\/[^)]+\)/g)?.length, listed, "one repository link for each listing");
  const { familySite, familyRepo } = template as unknown as Record<"familySite" | "familyRepo", (id: string) => string>;
  const demos = (template.FAMILY as { id: string }[]).filter((one) => familySite(one.id) !== familyRepo(one.id));
  assert.equal(block.match(/\[Demo\]\(/g)?.length, demos.length, "one demo link for each listing of a package with a demo site");
  const rows = block.split("\n").filter((line) => line.startsWith("|"));
  assert.ok(rows.every((row) => row.match(/(?<!\\)\|/g)?.length === 4), "three columns in every row");
  assert.equal(rows.filter((row) => /<br>.*[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}].* \|/u.test(row)).length, listed, "one Japanese line each");
  const pictures = [...block.matchAll(/<img src="https:\/\/johnmorrisdotca\.github\.io\/kazoku-ui\/cards\/([^"]+)"/g)].map((match) => match[1] as string);
  assert.equal(pictures.length, listed, "one picture each");
  for (const picture of pictures) assert.ok(existsSync(new URL(`../demo/cards/${picture}`, import.meta.url)), `${picture} is in demo/cards`);
  for (const id of ["ludishtein", "rest-in-pieces"]) {
    const plain = readme.familyReadmeBlock(id);
    assert.doesNotMatch(plain, /<img/, `${id}'s README has no room for the pictures`);
    assert.ok(plain.length < listed * 190, `the block without pictures is ${plain.length} characters`);
  }
});

test("every name in the family's list is a title, never the slug", () => {
  const names = template.FAMILY as { id: string; name: string }[];
  assert.deepEqual(names.filter((one) => one.name === one.id || /^\p{Ll}/u.test(one.name) || one.name.includes("-")).map((one) => one.name), []);
});

test("family.css is one file: its path is the file the subpath names, and copying it puts it beside the pages", () => {
  const css = readFileSync(style.familyCssPath(), "utf8");
  assert.match(css, /^\/\*\n \* family\.css: the one look/);
  for (const needle of ["--page:", ".fam-button", ".fam-seg", ".fam-felt", "kazoku-menu", ".fam-menu-row", 'nav a[aria-current="page"]', ".lang button", ".fam-site", ".fam-kin", ".fam-foot"]) assert.ok(css.includes(needle), needle);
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

type Groups = { id: string; members: string[]; sections?: { members: string[] }[] }[];
const { FAMILY_GROUPS, FAMILY_TABS, FAMILY_TAB_NAMES, familyGroupsFor } = template as unknown as { FAMILY_GROUPS: Groups; FAMILY_TABS: Record<string, string[]>; FAMILY_TAB_NAMES: Record<string, unknown>; familyGroupsFor(id: string): Groups };
const groupIds = (groups: Groups): string[] => groups.map((group) => group.id);

test("every package is in exactly one group, in FAMILY's order, and every group has its tabs", () => {
  assert.deepEqual(FAMILY_GROUPS.flatMap((group) => group.members), template.FAMILY.map((one) => one.id));
  for (const group of FAMILY_GROUPS) {
    assert.deepEqual(group.members, [...group.members].sort(), group.id);
    if (group.sections) assert.deepEqual(group.sections.flatMap((section) => section.members).sort(), group.members, `${group.id}'s sections`);
    for (const tab of FAMILY_TABS[group.id]!) assert.ok(tab === "more" || tab in FAMILY_TAB_NAMES, `${group.id}: ${tab}`);
  }
});

test("a package's own group comes first in its README, and the rest keep the default order", () => {
  const usual = groupIds(FAMILY_GROUPS);
  assert.deepEqual(usual, ["games", "drawings", "lookups", "text", "developer", "fonts", "space"]);
  assert.deepEqual(groupIds(familyGroupsFor("kirimoji")), ["text", ...usual.filter((id) => id !== "text")]);
  assert.deepEqual(groupIds(familyGroupsFor("no-such-package")), usual, "an unknown id");
  assert.deepEqual(groupIds(FAMILY_GROUPS), usual, "the list itself is not reordered");
  assert.match(readme.familyReadmeBlock("kirimoji"), /\n\| \*\*Text tools [^\n]+\n(\| <img [^\n]+\n)+\| \*\*Games /);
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
  assert.ok(template.familyFooter({ id: "asanova", credits: CREDITS }).includes('/asanova/blob/main/OFL.txt" data-text-en="OFL 1.1 licence"'));
  assert.ok(readme.familyReadmeBlock("asanova").includes("Asanova is under OFL 1.1"));
  assert.ok(template.familyFooter({ id: "kuni", credits: CREDITS }).includes('/kuni/blob/main/LICENSE" data-text-en="MIT licence"'));
});

test("the colours worked out from a page's own keep their hue", () => {
  // A pale colour read back through oklch() has no hue in Chromium 159, and is then drawn pink.
  const parts = readFileSync(new URL("../src/shared/base.ts", import.meta.url), "utf8");
  for (const css of [readFileSync(style.familyCssPath(), "utf8"), parts]) {
    assert.ok(css.includes("oklab(from "));
    assert.ok(!css.includes("oklch(from "));
  }
});
