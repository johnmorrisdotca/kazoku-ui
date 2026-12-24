// The files for the root of the host, which no package's site can write: robots.txt, sitemap-index.xml and a page that links every package.
//   node scripts/host-map.mjs <folder>
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { FAMILY, FAMILY_GROUPS, FAMILY_PITCH, FAMILY_PITCH_JA, FAMILY_NOT_SITES, familySite } from "../src/family-template/index.mjs";

const HOST = "https://johnmorrisdotca.github.io/";
const out = process.argv[2];
if (!out) throw new Error("name the folder to write into: node scripts/host-map.mjs <folder>");

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sentence = (text) => `${text[0].toUpperCase()}${text.slice(1)}.`;
// A site map index may only name maps of its own host.
const maps = [...FAMILY.map((one) => familySite(one.id)), ...FAMILY_NOT_SITES.map((id) => `${HOST}${id}/`)].filter((site) => site.startsWith(HOST)).sort();

const item = (id) => {
  const one = FAMILY.find((member) => member.id === id);
  const japanese = FAMILY_PITCH_JA[id];
  return `<li><a href="${familySite(id)}">${escapeHtml(one.name)} <span lang="ja">${escapeHtml(one.kana)}</span></a><p>${escapeHtml(sentence(FAMILY_PITCH[id]))}</p>${japanese ? `<p lang="ja">${escapeHtml(japanese)}。</p>` : ""}</li>`;
};
const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Packages / パッケージ</title>
    <link rel="canonical" href="${HOST}" />
    <meta name="description" content="Open-source packages for games, Japanese text, maps, the sky and more, each with a demo and documentation." />
    <style>:root { color-scheme: light dark; } body { font: 1rem/1.5 system-ui, sans-serif; max-width: 42rem; margin: 0 auto; padding: 1rem; } li { margin-bottom: 0.75rem; } li p { margin: 0; }</style>
  </head>
  <body>
    <main>
      <h1>Packages / <span lang="ja">パッケージ</span></h1>
      <p>Each package has a site of its own.</p>
      <p lang="ja">パッケージごとに専用のサイトがあります。</p>
      ${FAMILY_GROUPS.map((group) => `<h2>${escapeHtml(group.en)} / <span lang="ja">${escapeHtml(group.ja)}</span></h2>\n      <ul>\n        ${group.members.map(item).join("\n        ")}\n      </ul>`).join("\n      ")}
    </main>
  </body>
</html>
`;

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), page);
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${HOST}sitemap-index.xml\n`);
writeFileSync(join(out, "sitemap-index.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.map((site) => `  <sitemap><loc>${site}sitemap.xml</loc></sitemap>\n`).join("")}</sitemapindex>\n`);
console.log(`${maps.length} site maps and ${FAMILY.length} packages written to ${out}`);
