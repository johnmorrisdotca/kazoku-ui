// The files for the root of the host, which no package's site can write: robots.txt, sitemap-index.xml and a page that links every package.
//   node scripts/host-map.mjs <folder>
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { buildFamilyParts, familyCssPath } from "../src/family-style/index.mjs";
import { FAMILY, FAMILY_GROUPS, FAMILY_NOT_SITES, FAMILY_PITCH, FAMILY_PITCH_JA, FAMILY_SCRIPT, FAMILY_SLOGAN, FAMILY_SLOGAN_JA, familySite } from "../src/family-template/index.mjs";

const HOST = "https://johnmorrisdotca.github.io/";
const out = process.argv[2];
if (!out) throw new Error("name the folder to write into: node scripts/host-map.mjs <folder>");

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sentence = (text) => `${text[0].toUpperCase()}${text.slice(1)}.`;
// A site map index may only name maps of its own host.
const maps = [...FAMILY.map((one) => familySite(one.id)), ...FAMILY_NOT_SITES.map((id) => `${HOST}${id}/`)].filter((site) => site.startsWith(HOST)).sort();

const CARDS = process.env.FAMILY_CARDS ?? `${HOST}kazoku-ui/cards/`;
const both = (en, ja) => ` data-text-en="${escapeHtml(en)}" data-text-ja="${escapeHtml(ja)}">${escapeHtml(en)}`;
const kinds = FAMILY_GROUPS.map((group) => `<a class="fam-button" href="#${group.id}" data-kind="${group.id}"><span${both(group.en, group.ja)}</span><span class="count">${group.members.length}</span></a>`).join("");
const tile = (id, kind) => {
  const one = FAMILY.find((member) => member.id === id);
  return `<li data-kind="${kind}"><a href="${familySite(id)}" data-id="${id}"><img src="${CARDS}${id}.webp" alt="" loading="lazy" decoding="async"><span>${escapeHtml(one.name)}</span></a></li>`;
};
// What the large panel says about each package.
const about = Object.fromEntries(FAMILY_GROUPS.flatMap((group) => group.members.map((id) => {
  const one = FAMILY.find((member) => member.id === id);
  return [id, { name: one.name, kana: one.kana, en: FAMILY_SLOGAN[id], ja: FAMILY_SLOGAN_JA[id], more: FAMILY_PITCH[id].length > 48 ? sentence(FAMILY_PITCH[id]) : "", moreJa: FAMILY_PITCH_JA[id] ? `${FAMILY_PITCH_JA[id]}。` : "", kind: group.en, kindJa: group.ja }];
})));
const first = "wakusei-planets";
const DESCRIPTION = "Open-source packages for games, Japanese text, maps, the sky and more, each with a demo and documentation.";
const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="google-site-verification" content="ruhbxNDbKDK495ooizUOsdPzeQFtzRwS9-Lc32X0bWE" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Packages / パッケージ</title>
    <link rel="canonical" href="${HOST}" />
    <meta name="description" content="${DESCRIPTION}" />
    <link rel="stylesheet" href="family.css" />
    <link rel="stylesheet" href="packages.css" />
  </head>
  <body>
    <main>
      <header>
        <div class="intro">
          <h1>Packages<span lang="ja">パッケージ</span></h1>
          <p class="slogan"${both(`${FAMILY.length} small things to play, look up, draw and build with.`, `遊ぶ、調べる、描く、作る。${FAMILY.length}の小さなパッケージ。`)}</p>
        </div>
        <nav>
          <kazoku-language-picker languages="en ja" address storage="packages.page.lang"></kazoku-language-picker>
          <kazoku-menu which="menu" class="fam-menu"><div class="fam-menu-row"><span class="fam-menu-label"${both("Theme", "テーマ")}</span><kazoku-theme-switch address storage="johnmorrisdotca.theme"></kazoku-theme-switch></div></kazoku-menu>
        </nav>
      </header>
      <nav class="kinds" aria-label="Kinds"><a class="fam-button" href="#all" data-kind="all"><span${both("Everything", "すべて")}</span><span class="count">${FAMILY.length}</span></a>${kinds}</nav>
      <div class="hall">
        <a class="show" id="show" href="${familySite(first)}">
          <img id="show-picture" src="${CARDS}large/${first}.webp" alt="" />
          <span class="show-kind" id="show-kind"></span>
          <strong><span id="show-name"></span> <span class="kana" id="show-kana" lang="ja"></span></strong>
          <span class="show-says" id="show-says"></span>
          <span class="show-more" id="show-more"></span>
          <span class="fam-button" data-primary="true"${both("Open", "開く")}</span>
        </a>
        <ul class="wall" id="wall">${FAMILY_GROUPS.flatMap((group) => group.members.map((id) => tile(id, group.id))).join("")}</ul>
      </div>
      <footer class="close"><div class="fam-end"><span>© John Morris</span><a href="https://github.com/johnmorrisdotca">GitHub</a><a href="https://www.npmjs.com/~johnmorrisdotca">npm</a></div></footer>
    </main>
    <script>${FAMILY_SCRIPT}
var ABOUT = ${JSON.stringify(about).replace(/</g, "\\u003c")};
var CARDS = ${JSON.stringify(CARDS)};
var KINDS = ${JSON.stringify(FAMILY_GROUPS.map((group) => group.id))};
(function packagesPage() {
  var wall = document.getElementById("wall"), shown = "";
  var put = function (name, text) { document.getElementById(name).textContent = text; };
  var show = function (id) {
    var one = ABOUT[id], ja = document.documentElement.lang === "ja", link = wall.querySelector('[data-id="' + id + '"]');
    if (shown !== id) document.getElementById("show-picture").src = CARDS + "large/" + id + ".webp";
    shown = id;
    document.getElementById("show").href = link.href;
    put("show-kind", ja ? one.kindJa : one.kind);
    put("show-name", one.name);
    put("show-kana", one.kana);
    put("show-says", ja ? one.ja : one.en);
    put("show-more", ja ? one.moreJa : one.more);
    wall.querySelectorAll("a").forEach(function (each) { each.toggleAttribute("data-shown", each === link); });
  };
  var choose = function () {
    var kind = location.hash.slice(1);
    if (KINDS.indexOf(kind) < 0) kind = "all";
    document.body.dataset.kind = kind;
    document.querySelectorAll(".kinds a").forEach(function (each) { if (each.dataset.kind === kind) { each.setAttribute("aria-current", "true"); each.parentElement.scrollLeft = each.offsetLeft - (each.parentElement.clientWidth - each.offsetWidth) / 2; } else each.removeAttribute("aria-current"); });
    wall.querySelectorAll("li").forEach(function (each) { each.toggleAttribute("data-dim", kind !== "all" && each.dataset.kind !== kind); });
    show(kind === "all" ? "${first}" : wall.querySelector("li:not([data-dim]) a").dataset.id);
  };
  document.querySelectorAll(".kinds a").forEach(function (each) {
    each.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      history.pushState(null, "", each.getAttribute("href"));
      choose();
    });
  });
  ["pointerover", "focusin"].forEach(function (type) {
    wall.addEventListener(type, function (event) {
      var link = event.target.closest("a");
      if (link !== null && !link.parentElement.hasAttribute("data-dim")) show(link.dataset.id);
    });
  });
  addEventListener("popstate", choose);
  addEventListener("hashchange", choose);
  new MutationObserver(function () { show(shown); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  choose();
})();
familyLanguage({ id: "packages", words: { en: {}, ja: {} } });</script>
    <script type="module" src="kazoku-parts.js"></script>
  </body>
</html>
`;
const css = `:root { --intro-room: 8rem; --intro-room-wide: 6.5rem; }
.kinds { display: flex; flex-wrap: wrap; gap: 7px; margin: 0 0 32px; min-height: 0; justify-content: flex-start; }
.kinds .fam-button { flex: none; gap: 7px; min-height: 44px; padding: 0 12px; font-size: .9375rem; color: var(--ink); }
.kinds .count { font-weight: 400; color: var(--muted); font-variant-numeric: tabular-nums; }
.kinds [aria-current], .kinds [aria-current]:hover { background: var(--ink); border-color: var(--ink); color: var(--page); }
.kinds [aria-current] .count { color: inherit; opacity: .75; }
.hall { display: grid; grid-template-columns: 400px minmax(0, 1fr); gap: 48px; align-items: start; }
.show { position: sticky; top: 24px; display: block; color: var(--ink); text-decoration: none; }
.show img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; border: 1px solid var(--rule); border-radius: 8px; background: var(--tray); }
.show-kind { display: block; margin-top: 18px; font-size: .9375rem; color: var(--muted); }
.show strong { display: block; margin-top: 2px; font-size: 2.25rem; line-height: 1.15; letter-spacing: -.03em; }
.show .kana { font-size: 1.0625rem; font-weight: 400; letter-spacing: 0; color: var(--muted); }
.show-says { display: block; margin-top: 10px; font-size: 1.25rem; line-height: 1.4; font-weight: 600; letter-spacing: -.01em; }
.show-more { display: block; margin: 8px 0 0; font-size: 1rem; line-height: 1.5; color: var(--muted); }
.show .fam-button { display: inline-flex; margin-top: 20px; align-items: center; min-height: 44px; padding: 0 26px; font-size: 1rem; }
.wall { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 22px 18px; list-style: none; margin: 0; padding: 0; }
.wall li { transition: opacity .18s; }
.wall li[data-dim] { order: 1; opacity: .18; }
.wall a { display: block; color: var(--ink); text-decoration: none; }
.wall img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; border: 1px solid var(--rule); border-radius: 6px; background: var(--tray); }
.wall a[data-shown] img { outline: 2px solid var(--ink); outline-offset: 3px; }
.wall a[data-shown] span { font-weight: 700; }
.wall span { display: block; margin-top: 8px; font-size: .875rem; line-height: 1.25; }
@media (max-width: 900px) {
  .hall { display: block; }
  .show { display: none; }
  .wall { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); }
  .wall li[data-dim] { display: none; }
  .kinds { flex-wrap: nowrap; margin: 0 -16px 20px; padding: 0 16px; overflow-x: auto; scrollbar-width: none; }
}
:root[data-theme="dark"] .wall img, :root[data-theme="dark"] .show img { filter: brightness(.88); }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) :is(.wall, .show) img { filter: brightness(.88); } }
@media (prefers-reduced-motion: reduce) { .wall li { transition: none; } }
`;

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), page);
writeFileSync(join(out, "packages.css"), css);
copyFileSync(familyCssPath(), join(out, "family.css"));
await buildFamilyParts(out);
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${HOST}sitemap-index.xml\n`);
writeFileSync(join(out, "sitemap-index.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.map((site) => `  <sitemap><loc>${site}sitemap.xml</loc></sitemap>\n`).join("")}</sitemapindex>\n`);
console.log(`${maps.length} site maps and ${FAMILY.length} packages written to ${out}`);
