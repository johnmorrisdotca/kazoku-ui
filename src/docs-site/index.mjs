// docs-site: the documentation site every johnmorrisdotca package publishes beside its demo, at
// https://johnmorrisdotca.github.io/<package>/docs/. It is part of kazoku-ui (@johnmorrisdotca/kazoku-ui/docs-site, and the
// `kazoku-docs-site` command); packages do not keep copies. DOCS_SITE_VERSION is the day this file was last changed.
// Its only input from a package is docs/site.json and the guides.
//
// A package writes only text, never HTML:
//
//   - its doc comments (TSDoc) on every public export: a summary, `@param` for each parameter, `@returns` (saying what
//     null or undefined means, when the function can return one), and at least one `@example` holding a fenced block
//     that imports the package by name, as a user would;
//   - its guides, as Markdown under docs/guides/ (English) and docs/guides/ja/ (Japanese, the same file names), each
//     opening with front matter:
//
//       ---
//       title: Getting started
//       section: tutorial          (tutorial, how-to, explanation, learn, troubleshooting or upgrading)
//       order: 1                   (its place in its section; optional)
//       description: One sentence for the contents, the search results and llms.txt.
//       ---
//
//     The front matter is parsed strictly, as YAML (`pnpm docs:check` fails with the file and the line, as GitHub's "Error in user YAML" does):
//     one `key: value` to a line from the left edge, and a value in "double quotes" when it holds a colon and a space or " #", or starts with one
//     of `[ ] { } & * ! | > % @` or a backtick; no tab, no indented continuation, no key twice.
//
//     A guide has `##` and `###` headings (its title is the page's one `#`), names a fenced block's language, links to
//     another guide by its file (`other.md#a-heading`), to an export by `api:name` (or `api:entry.name` where two entry
//     points export different things under one name), to an entry point by `entry:slug` (`entry:main` for the package's
//     own), and to a file of the repository by its relative path. `CHANGELOG.md` becomes the Changelog page.
//
//     Tabs, for one snippet in several frameworks: two or more fenced blocks in a row at the guide's top level, with only
//     blank lines between, each naming its tab after its language, are one set of tabs, labelled with those names:
//
//       ```tsx tab="React"
//       <Flag code="JP" />
//       ```
//
//       ```vue tab="Vue"
//       <Flag code="JP" />
//       ```
//
//     The tab name is in double quotes and is shown as written (a framework's name, the same in both languages). A set names
//     each tab once, and a tabbed block never stands alone (`pnpm docs:check` says so). Without JavaScript every block is
//     shown under its name. With JavaScript, one block shows at a time under a tab list (a click, or the arrow keys, Home and End),
//     every set on the page switches to the same name, and the last pick is saved in localStorage when possible;
//   - docs/site.json: { "job": "Japanese text tools for JavaScript", "icon": "<data: URI>", "pitch": { "en", "ja" },
//     "name": { "en", "ja" }, "home": "overview", "entries": { "./wareki": { "en": "Era years", "ja": "和暦" } } }. "home" names a guide that is
//     shown in full on the home page, in place of its pitch and install line, and "script" a script in site/ for every page. Only "job" is required: the
//     plain English description of what the package does. Every title that search engines read includes it with the Japanese
//     name, as "<Name> <kanji> — <job>" (the docs' <title> and og:title, llms.txt; and, by the README standard, the npm
//     description, the GitHub description, the README's title and the social preview). The rest is the header's lines
//     and the entry points' titles.
//     A typed word that is on no page gets the closest word of the site's titles, headings and names ("Did you mean"), with the results left as they are. "didYouMean":
//     false turns that off, and a list of words in its place is offered along with the site's.
//
// What it makes, under site/ (the folder the Pages workflow publishes), after the demo is built:
//
//   site/docs/index.html                     the home: what the package is, its entry points, the guides
//   site/docs/guides/<slug>.html             one page per guide, from docs/guides/<slug>.md
//   site/docs/api/<entry>/index.html         one page per entry point ("main" is the package's own name)
//   site/docs/api/<entry>/<export>.html      one page per public export: signature, parameters, what it returns and
//                                            what null means, members, every example with the output it printed when
//                                            the site was built, "View source" and "Edit on GitHub"
//   site/docs/changelog.html, search.html    the changelog, rendered; search (Pagefind, built here, run in the browser)
//   site/docs/ja/…                           the same pages in Japanese (the reference's descriptions stay English)
//   site/docs/did-you-mean.js                the words a search can suggest, loaded when a typed word is not in the results shown
//   site/docs/did-you-mean-text-<lang>.js    every word the pages say, so that a word on no page gets a suggestion
//   site/docs/**/*.md                        each page as Markdown, for tools and language models
//   site/api.html                            the old one-page reference, kept as an index with its old anchors
//   site/llms.txt, site/llms-full.txt        the site for language models (llmstxt.org)
//   site/sitemap.xml                         every page of site/, the demo's too, that a person should land on; each gets a
//                                            canonical link unless it has one (sitemap.mjs says what is left out)
//
// A page of a family member loads the demo's site/kazoku-parts.js (the family's header parts) when the demo built one:
// the file is checked for in site/ when the pages are written, so a package without it never requests a missing file.
// The "script" of docs/site.json is loaded in the same way.
//
//   kazoku-docs-site build            run the examples, write the pages, index them for search (after `pnpm build`)
//   kazoku-docs-site check            the same checks and the examples, writing nothing
//   kazoku-docs-site size [--write]   measure every entry point, minified and gzipped (docs/bundle-size.json)
//
// It needs `marked`, `typescript`, `esbuild` and `pagefind` in the package's own devDependencies (kazoku-ui lists them as optional peers).
//
// Every example runs when the site is built: TypeScript is type-checked (strict, against the built package), then each
// block runs in Node and what it prints is shown under it. A block that fails stops the build. Fence flags as in the
// README standard: `ts no-run` is type-checked and not run, `ts no-check` is shown and neither.
import console from "node:console";
import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";
import process from "node:process";

import { familyCssPath } from "../family-style/index.mjs";
import { FAMILY_SCRIPT, FAMILY_WORDS, familyFooter, familyHead, familyHeader, familyUnreviewed } from "../family-template/index.mjs";
import { DOCS_CSS, docsScript, searchScript } from "./assets.mjs";
import { docsProblems } from "./checks.mjs";
import { writeDidYouMean } from "./did-you-mean.mjs";
import { GUIDE_SECTIONS, LANGS } from "./constants.mjs";
import { runExamples } from "./examples.mjs";
import { importLineOf, navigationEntries, shortLabel } from "./labels.mjs";
import { fencesOf, highlight, renderMarkdown } from "./markdown.mjs";
import { guideImage, guideLink, modelOf, pagePath, referenceTarget } from "./model.mjs";
import { packageOf } from "./package.mjs";
import { addressOf, sitemapProblems, writeSitemap } from "./sitemap.mjs";
import { measureBundles, sizeBadge } from "./sizes.mjs";
import { escapeHtml, fill, firstSentence, hrefFrom, read, sizeText, toPosix } from "./text.mjs";
import { DOCS_WORDS } from "./words.mjs";

export { sitemapProblems, writeSitemap };
export { DOCS_CSS, docsScript } from "./assets.mjs";
export { docsProblems } from "./checks.mjs";
export { suggestionWords } from "./did-you-mean.mjs";
export { GUIDE_SECTIONS } from "./constants.mjs";
export { runExamples } from "./examples.mjs";
export { guidesOf, parseFrontMatter } from "./guides.mjs";
export { importLineOf, navigationEntries, shortLabel } from "./labels.mjs";
export { fencesOf, highlight, renderMarkdown } from "./markdown.mjs";
export { modelOf } from "./model.mjs";
export { packageOf } from "./package.mjs";
export { referenceOf } from "./reference.mjs";
export { measureBundles, sizeBadge } from "./sizes.mjs";
export { escapeHtml, slugOf } from "./text.mjs";
export { DOCS_WORDS } from "./words.mjs";

/** The day this file was last changed. */
export const DOCS_SITE_VERSION = "2026-12-28-menus";
const GLOBE = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>`;
const languageTitle = (lang) => (lang === "en" ? "Language" : "Language / 言語");
/** A globe button with the page's language code, and the list it opens. `frame` turns each button in the list into a link to the page in that language. */
const languageMenu = (lang) => `<div class="lang"><button type="button" class="lang-opener" lang="en" popovertarget="docs-lang" aria-label="${lang.toUpperCase()}, Language">${GLOBE}<span>${lang.toUpperCase()}</span></button><div id="docs-lang" popover role="dialog" aria-label="${languageTitle(lang)}"><button type="button" data-lang="en" lang="en"><span>English</span></button><button type="button" data-lang="ja" lang="ja"><span>日本語</span><span class="english" lang="en">Japanese</span></button></div></div>`;
/** The header and footer of a page, from the family's template, with the words filled in here. `home`, `demo` and `twins` are the page's own links to the docs' home, the demo and itself in each language. */
function headerAndFooter(site, lang, words, { home, demo, twins }) {
  const all = { ...FAMILY_WORDS[lang], ...words, pitch: site.pitch[lang], name: site.nameLine[lang], foot: words.foot };
  const say = (html) => html
    .replace(/<(\w+)([^>]*?) data-say="(\w+)"([^>]*)><\/\1>/g, (whole, tag, before, key, after) => `<${tag}${before}${after}>${escapeHtml(all[key] ?? "")}</${tag}>`)
    .replace(/ data-say-label="(\w+)"/g, (whole, key) => ` aria-label="${escapeHtml(all[key] ?? "")}"`)
    .replace(/ data-say-title="(\w+)"/g, (whole, key) => ` title="${escapeHtml(all[key] ?? "")}"`)
    .replace(/( data-text-en="[^"]*" data-text-ja="([^"]*)")>[^<]*/g, (whole, texts, ja) => (lang === "ja" ? `${texts}>${ja}` : whole));
  let header = site.inFamily ? familyHeader({ id: site.id, links: [{ href: demo, say: "demo" }] }) : `<header><div class="intro"><h1>${escapeHtml(site.name)}${site.kana ? `<span lang="ja">${escapeHtml(site.kana)}</span>` : ""}</h1><p data-say="pitch"></p></div><nav>${languageMenu(lang)}<a href="${escapeHtml(site.siteUrl)}" data-say="demo"></a><a href="${site.repoUrl}">GitHub</a><a href="https://www.npmjs.com/package/${site.pkg.name}">npm</a></nav></header>`;
  header = say(header)
    .replace(/<kazoku-language-picker[^>]*><\/kazoku-language-picker>/, languageMenu(lang))
    .replace(/<h1>([\s\S]*?)<\/h1>/, (whole, inner) => `<p class="docs-brand"><a href="${home}">${inner}</a></p>`)
    .replace("<nav>", `<nav aria-label="${escapeHtml(words.siteLabel)}">`)
    .replace(/<button type="button" data-lang="(\w+)" lang="\w+">([\s\S]*?)<\/button>/g, (whole, code, label) => `<a href="${escapeHtml(twins[code])}" data-lang="${code}" lang="${code}" hreflang="${code}"${code === lang ? ` aria-current="true"` : ""}>${label}</a>`);
  const footer = site.inFamily ? say(familyFooter({ id: site.id, credits: site.credits?.en, creditsJa: site.credits?.ja, creditsHref: site.credits?.href ?? `${site.repoUrl}/blob/main/LICENSE` })) : `<footer><span>${escapeHtml(words.foot)}</span><span><code>npm install ${escapeHtml(site.pkg.name)}</code> · MIT © John Morris</span></footer>`;
  return { header, footer };
}
/** One page of the docs: its header, contents, text and footer. */
function frame(model, page, words, content) {
  const { site } = model;
  const lang = page.lang;
  const home = hrefFrom(pagePath(lang, page.path), pagePath(lang, "index.html"));
  const demo = posix.relative(posix.dirname(`docs/${pagePath(lang, page.path)}`), "index.html") + (lang === "ja" ? "?lang=ja" : "");
  const twins = Object.fromEntries(LANGS.map((other) => [other, hrefFrom(pagePath(lang, page.path), pagePath(other, page.path))]));
  const { header, footer } = headerAndFooter(site, lang, words, { home, demo, twins });
  const unreviewed = lang === "ja" && site.inFamily ? familyUnreviewed({ id: site.id }).replace(" hidden>", ">") : "";
  const alternates = [...LANGS.map((other) => [other, other]), ["x-default", "en"]].map(([code, other]) => `<link rel="alternate" hreflang="${code}" href="${escapeHtml(addressOf(site.siteUrl, `docs/${pagePath(other, page.path)}`))}" />`);
  const englishRoot = hrefFrom(pagePath(lang, page.path), "index.html").replace(/index\.html$/, "") || "./";
  const title = page.path === "index.html" ? site.headline : `${page.title} · ${site.headline}`;
  return `<!doctype html>
<html lang="${lang}" data-docs-root="${escapeHtml(englishRoot)}">
  <head>
    ${familyHeadFor(site, { title, description: page.description || site.pitch[lang], ogTitle: site.headline })}
    <link rel="icon" href="${site.icon}" />
    ${page.indexed === false ? `<meta name="robots" content="noindex" />` : alternates.join("\n    ")}
    <link rel="stylesheet" href="${englishRoot}family.css" />
    <link rel="stylesheet" href="${englishRoot}docs.css" />
  </head>
  <body>
    <a class="docs-skip" href="#content">${escapeHtml(words.skip)}</a>
    <div class="docs-page">
      ${header}
      <div class="docs-layout">
        <details class="docs-menu" open>
          <summary>${escapeHtml(words.menu)}</summary>
          ${sidebar(model, page, words)}
        </details>
        <main id="content" class="docs-content" tabindex="-1"${page.indexed === false ? "" : ` data-pagefind-body`}>
          ${page.section ? `<span hidden data-pagefind-meta="section">${escapeHtml(page.section)}</span>` : ""}
          ${content}
          ${unreviewed}
        </main>
      </div>
      ${footer}
    </div>
    <script>${site.inFamily ? FAMILY_SCRIPT : ""}${docsScript(site.id, words)}</script>${site.inFamily && model.kazokuParts ? `\n    <script type="module" src="${englishRoot}../kazoku-parts.js"></script>` : ""}${model.ownScript ? `\n    <script type="module" src="${englishRoot}../${escapeHtml(site.script)}"></script>` : ""}${page.script ? `\n    <script>${page.script}</script>` : ""}
  </body>
</html>
`;
}
const familyHeadFor = (site, { title, description, ogTitle = title }) => (site.inFamily ? familyHead({ id: site.id, title, description, ogTitle }) : [`<meta charset="utf-8" />`, `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`, `<title>${escapeHtml(title)}</title>`, `<meta name="description" content="${escapeHtml(description)}" />`, `<meta name="theme-color" content="#2f5d4a" />`, `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`, `<meta property="og:description" content="${escapeHtml(description)}" />`].join("\n    "));
/** The contents: the overview, the reference by entry point, then the guides by kind, then the changelog. */
function sidebar(model, page, words) {
  const lang = page.lang;
  const from = pagePath(lang, page.path);
  const link = (path, label, extra = "") => `<a href="${escapeHtml(hrefFrom(from, pagePath(lang, path)))}"${path === page.path ? ` aria-current="page"` : ""}>${label}${extra}</a>`;
  const visible = navigationEntries(model.reference.entries, page.path);
  const catalogue = visible.length < model.reference.entries.length ? `<li>${link("index.html#reference", escapeHtml(words.entryPoints))}</li>` : "";
  const entries = visible.map((entry) => `<li>${link(`api/${entry.slug}/index.html`, escapeHtml(shortLabel(entry.title[lang], entry.key)))}</li>`).join("\n          ");
  const guides = GUIDE_SECTIONS.map((section) => {
    const list = model.english.filter((guide) => guide.section === section && guide.slug !== model.site.home);
    if (list.length === 0) return "";
    const label = (guide) => escapeHtml((model.guides.find((one) => one.slug === guide.slug && one.lang === lang) ?? guide).title);
    if (list.length === 1 && section !== "how-to" && section !== "explanation") return `<li>${link(`guides/${list[0].slug}.html`, label(list[0]))}</li>`;
    return `<li><h3 class="fam-sr">${escapeHtml(words[section])}</h3><details${list.some((guide) => page.path === `guides/${guide.slug}.html`) || section === "tutorial" || section === "how-to" ? " open" : ""}><summary>${escapeHtml(words[section])}</summary><ul>${list.map((guide) => `<li>${link(`guides/${guide.slug}.html`, label(guide))}</li>`).join("")}</ul></details></li>`;
  }).join("\n          ");
  return `<nav class="docs-side" aria-label="${escapeHtml(words.sideLabel)}">
        <form class="docs-search" role="search" action="${escapeHtml(hrefFrom(from, pagePath(lang, "search.html")))}">
          <label class="fam-sr" for="docs-side-q">${escapeHtml(words.searchLabel)}</label>
          <input id="docs-side-q" class="fam-field" type="search" name="q" placeholder="${escapeHtml(words.searchPlaceholder)}" autocomplete="off" />
          <button class="fam-button" type="submit">${escapeHtml(words.search)}</button>
        </form>
        <ul>
          <li>${link("index.html", escapeHtml(words.home))}</li>
        </ul>
        <h2>${escapeHtml(words.reference)}</h2>
        <ul>
          ${catalogue}
          ${entries}
        </ul>
        <h2>${escapeHtml(words.guides)}</h2>
        <ul>
          ${guides}
          <li>${link("changelog.html", escapeHtml(words.changelog))}</li>
        </ul>
      </nav>`.replace(/<li><h3 class="fam-sr">[^<]*<\/h3>/g, "<li>");
}
/** Renders a doc comment's Markdown on an API page, with export links relative to this page. */
function docMarkdown(model, page, text, options = {}) {
  const from = pagePath(page.lang, page.path);
  return renderMarkdown(text, {
    ...options,
    resolve: (href) => {
      if (/^(https?:|mailto:|#)/.test(href)) return href;
      const target = referenceTarget(model, href);
      return target === null ? null : hrefFrom(from, pagePath(page.lang, target));
    },
    code: (name) => {
      const target = referenceTarget(model, name);
      return target === null || target === page.path ? null : hrefFrom(from, pagePath(page.lang, target));
    },
  });
}
const kindBadge = (words, kind) => `<span class="fam-badge docs-kind" data-pagefind-ignore>${escapeHtml(words[`kind_${kind}`] ?? kind)}</span>`;
/** One export's page. */
function itemPage(model, item, lang, outputs) {
  const words = DOCS_WORDS[lang];
  const page = { lang, path: item.page, title: item.name, description: firstSentence(item.summary).replace(/`/g, ""), section: words.reference };
  const entry = model.reference.entries.find((one) => one.key === item.entry);
  const md = (text, options) => docMarkdown(model, page, text, options);
  const english = lang === "en" ? "" : ` lang="en"`;
  const parts = [];
  parts.push(`<p class="docs-crumbs" data-pagefind-ignore><a href="${hrefFrom(pagePath(lang, page.path), pagePath(lang, `api/${entry.slug}/index.html`))}">${escapeHtml(words.reference)} · ${escapeHtml(entry.title[lang])}</a></p>`);
  parts.push(`<h1 data-pagefind-weight="10"><code data-pagefind-meta="title">${escapeHtml(item.name)}</code>${kindBadge(words, item.kind)}</h1>`);
  if (lang !== "en" && words.englishOnly) parts.push(`<p class="docs-note">${escapeHtml(words.englishOnly)}</p>`);
  if (item.deprecated !== null) parts.push(`<div class="docs-note"${english}><strong>${escapeHtml(words.deprecated)}.</strong> ${md(item.deprecated)}</div>`);
  parts.push(`<div class="docs-lead"${english}>${md(item.summary)}</div>`);
  parts.push(`<p class="fam-fine docs-import" data-pagefind-ignore>${escapeHtml(words.importLine)}</p><pre class="docs-signature"><code>${highlight(importLineOf(item), "ts")}</code></pre>`);
  if (item.alsoIn.length > 0) parts.push(`<p class="fam-fine">${escapeHtml(words.alsoFrom)}: ${item.alsoIn.map((path) => `<code>${escapeHtml(path)}</code>`).join(", ")}</p>`);
  parts.push(`<h2 id="definition">${escapeHtml(words.definition)}</h2><pre class="docs-signature"><code>${highlight(item.signature, "ts")}</code></pre>`);
  if (item.params.length > 0) {
    parts.push(`<h2 id="parameters">${escapeHtml(words.parameters)}</h2><div class="fam-table-box"><table><thead><tr><th>${escapeHtml(words.nameCol)}</th><th>${escapeHtml(words.typeCol)}</th><th>${escapeHtml(words.descriptionCol)}</th></tr></thead><tbody>${item.params.map((param) => `<tr><td><code>${escapeHtml(param.name)}</code>${param.optional ? ` <span class="fam-muted">(${escapeHtml(words.optional)})</span>` : ""}</td><td><code>${escapeHtml(param.type)}</code></td><td${english}>${md(param.doc)}</td></tr>`).join("")}</tbody></table></div>`);
  }
  if (item.returns && !item.returns.void) parts.push(`<h2 id="returns">${escapeHtml(words.returns)}</h2><p><code>${escapeHtml(item.returns.type)}</code></p><div${english}>${md(item.returns.doc)}</div>`);
  if (item.members.length > 0) {
    parts.push(`<h2 id="members">${escapeHtml(words.members)}</h2><div class="fam-table-box"><table><thead><tr><th>${escapeHtml(words.nameCol)}</th>${item.kind === "namespace" ? "" : `<th>${escapeHtml(words.typeCol)}</th><th>${escapeHtml(words.descriptionCol)}</th>`}</tr></thead><tbody>${item.members.map((member) => {
      if (item.kind === "namespace") { const target = referenceTarget(model, member.name); return `<tr><td>${target ? `<a href="${hrefFrom(pagePath(lang, page.path), pagePath(lang, target))}"><code>${escapeHtml(member.name)}</code></a>` : `<code>${escapeHtml(member.name)}</code>`}</td></tr>`; }
      return `<tr><td><code>${escapeHtml(member.name)}</code>${member.optional ? ` <span class="fam-muted">(${escapeHtml(words.optional)})</span>` : ""}</td><td><code>${escapeHtml(member.type)}</code></td><td${english}>${md(member.doc)}</td></tr>`;
    }).join("")}</tbody></table></div>`);
  }
  if (item.remarks) parts.push(`<h2 id="remarks">${escapeHtml(words.remarks)}</h2><div${english}>${md(item.remarks, { headingOffset: 1 })}</div>`);
  if (item.examples.length > 0) {
    parts.push(`<h2 id="examples">${escapeHtml(words.examples)}</h2>`);
    item.examples.forEach((example, index) => {
      if (item.examples.length > 1 || example.title) parts.push(`<h3 id="example-${index + 1}">${escapeHtml(words.example)} ${index + 1}${example.title ? `: <span${english}>${escapeHtml(example.title.replace(/[.:]$/, ""))}</span>` : ""}</h3>`);
      const output = outputs.get(`item:${item.page}:${index}`);
      parts.push(`<div class="docs-code"><pre data-lang="${escapeHtml(example.lang)}"><code>${highlight(example.code, example.lang)}</code></pre>${output ? `<pre class="docs-output" aria-label="${escapeHtml(words.output)}"><code>${escapeHtml(output)}</code></pre>` : ""}</div>${output ? `<p class="fam-fine">${escapeHtml(words.output)}</p>` : ""}`);
    });
  }
  if (item.see.length > 0) parts.push(`<h2 id="see-also">${escapeHtml(words.seeAlso)}</h2><ul${english}>${item.see.map((text) => `<li>${md(text).replace(/^<p>|<\/p>\n?$/g, "")}</li>`).join("")}</ul>`);
  parts.push(metaLine(model, words, { source: `${model.site.repoUrl}/blob/main/${item.file}${item.generated ? "" : `#L${item.line}`}`, edit: `${model.site.repoUrl}/edit/main/${item.file}${item.generated ? "" : `#L${item.line}`}` }));
  return { ...page, html: frame(model, page, words, parts.join("\n          ")), markdown: itemMarkdown(model, item, outputs) };
}
const metaLine = (model, words, { source, edit }) => `<p class="docs-meta">${source ? `<a href="${escapeHtml(source)}" rel="noopener">${escapeHtml(words.viewSource)}</a>` : ""}${edit ? `<a href="${escapeHtml(edit)}" rel="noopener">${escapeHtml(words.edit)}</a>` : ""}<span>${escapeHtml(fill(words.madeFrom, { name: model.site.pkg.name, version: model.site.pkg.version }))}</span></p>`;
/** An export as Markdown, for llms-full.txt and the .md twin of its page. */
function itemMarkdown(model, item, outputs) {
  const lines = [`# ${item.name}`, "", `${item.kind} · \`${importLineOf(item)}\``, "", item.summary, "", "```ts", item.signature, "```", ""];
  if (item.params.length > 0) lines.push("## Parameters", "", ...item.params.map((param) => `- \`${param.name}\`${param.optional ? " (optional)" : ""}: \`${param.type}\`. ${param.doc}`), "");
  if (item.returns && !item.returns.void) lines.push("## Returns", "", `\`${item.returns.type}\`. ${item.returns.doc}`, "");
  if (item.members.length > 0) lines.push("## Members", "", ...item.members.map((member) => `- \`${member.name}\`${member.optional ? " (optional)" : ""}${member.type ? `: \`${member.type}\`` : ""}${member.doc ? `. ${member.doc}` : ""}`), "");
  if (item.remarks) lines.push("## Remarks", "", item.remarks, "");
  item.examples.forEach((example, index) => {
    lines.push(`## Example${item.examples.length > 1 ? ` ${index + 1}` : ""}${example.title ? `: ${example.title}` : ""}`, "", `\`\`\`${example.lang}`, example.code, "```", "");
    const output = outputs.get(`item:${item.page}:${index}`);
    if (output) lines.push("Prints:", "", "```text", output, "```", "");
  });
  return absoluteLinks(model, lines.join("\n"));
}
/** Markdown with its `api:` and `entry:` links as the addresses of those pages' Markdown copies. */
function absoluteLinks(model, markdown) {
  return markdown.replace(/\]\(((?:api|entry):[\w.-]+)\)/g, (whole, href) => {
    const target = referenceTarget(model, href);
    return target ? `](${model.site.docsUrl}${target.replace(/\.html$/, ".md")})` : whole;
  });
}
/** An entry point's page: its contents, its size, and each export with the first sentence of its description. */
function entryPage(model, entry, lang) {
  const words = DOCS_WORDS[lang];
  const page = { lang, path: `api/${entry.slug}/index.html`, title: `${entry.title[lang]}${entry.key === "." ? "" : ` (${entry.importPath.replace(model.site.pkg.name, "")})`}`, description: firstSentence(entry.doc), section: words.reference };
  const english = lang === "en" ? "" : ` lang="en"`;
  const items = entry.names.map((one) => ({ one, item: model.reference.items.find((item) => item.page && (item.name === one.name) && (item.entry === entry.key || item.alsoIn.includes(entry.importPath))) })).filter(({ item }) => item);
  const size = model.site.sizes?.entries?.[entry.key];
  const from = pagePath(lang, page.path);
  const parts = [
    `<p class="docs-crumbs" data-pagefind-ignore><span>${escapeHtml(words.reference)}</span></p>`,
    `<h1>${escapeHtml(entry.title[lang])}</h1>`,
    `<pre class="docs-signature"><code>${highlight(`import { … } from "${entry.importPath}";`, "ts")}</code></pre>`,
    size ? `<p class="fam-fine">${escapeHtml(size.chunks ? fill(words.sizeChunks, { size: sizeText(size.gzip), count: size.chunks.count, total: sizeText(size.chunks.gzip), largest: sizeText(size.chunks.largestGzip) }) : fill(words.size, { size: sizeText(size.gzip) }))}</p>` : "",
    lang !== "en" && words.englishOnly ? `<p class="docs-note">${escapeHtml(words.englishOnly)}</p>` : "",
    entry.doc ? `<div${english}>${docMarkdown(model, page, entry.doc, { headingOffset: 1 })}</div>` : "",
    `<h2 id="exports">${escapeHtml(words.exports)}</h2>`,
    `<div class="fam-table-box"><table><thead><tr><th>${escapeHtml(words.nameCol)}</th><th>${escapeHtml(words.kindCol)}</th><th>${escapeHtml(words.summaryCol)}</th></tr></thead><tbody>${items.map(({ item }) => `<tr><td><a href="${hrefFrom(from, pagePath(lang, item.page))}"><code>${escapeHtml(item.name)}</code></a></td><td>${escapeHtml(words[`kind_${item.kind}`] ?? item.kind)}</td><td${english}>${docMarkdown(model, page, firstSentence(item.summary)).replace(/^<p>|<\/p>\n?$/g, "")}</td></tr>`).join("")}</tbody></table></div>`,
    metaLine(model, words, { source: `${model.site.repoUrl}/blob/main/${toPosix(relative(model.site.repositoryRoot, entry.generatedBy ? resolve(model.site.root, entry.generatedBy) : entry.file))}`, edit: `${model.site.repoUrl}/edit/main/${toPosix(relative(model.site.repositoryRoot, entry.generatedBy ? resolve(model.site.root, entry.generatedBy) : entry.file))}` }),
  ];
  const markdown = [`# ${entry.title.en} (\`${entry.importPath}\`)`, "", entry.doc, "", ...items.map(({ item }) => `- [${item.name}](${model.site.docsUrl}${item.page.replace(/\.html$/, ".md")}): ${firstSentence(item.summary)}`), ""].join("\n");
  return { ...page, html: frame(model, page, words, parts.filter(Boolean).join("\n          ")), markdown: absoluteLinks(model, markdown) };
}
/** The reading order of the guides, for the Previous and Next links. */
const readingOrder = (model) => model.english.map((guide) => `guides/${guide.slug}.html`).concat(["changelog.html"]);
/** Renders a guide's Markdown as HTML for the page at `from`. */
function guideBody(model, guide, lang, from, outputs, options) {
  const fences = fencesOf(guide.body);
  const blockOutputs = new Map(fences.map((fence, index) => [index, outputs.get(`guide:${guide.file}:${index}`)]).filter(([, output]) => output));
  const anchorsOf = (one) => { const found = []; renderMarkdown(one.body, { headings: found, resolve: () => null }); return new Set(found.map((heading) => heading.id)); };
  return renderMarkdown(guide.body, {
    ...options, outputs: blockOutputs,
    resolve: (href) => guideLink(model, guide, href, from, [], anchorsOf),
    image: (href) => guideImage(model, guide, href, from, []),
    code: (name) => { const target = referenceTarget(model, name); return target === null ? null : hrefFrom(from, pagePath(lang, target)); },
  });
}
function guidePage(model, english, lang, outputs) {
  const words = DOCS_WORDS[lang];
  const guide = model.guides.find((one) => one.slug === english.slug && one.lang === lang) ?? english;
  const translated = guide.lang === lang;
  const page = { lang, path: `guides/${english.slug}.html`, title: guide.title, description: guide.description, section: words[guide.section] };
  const from = pagePath(lang, page.path);
  const headings = [];
  const body = guideBody(model, guide, lang, from, outputs, { headings });
  const tops = headings.filter((heading) => heading.level === 2);
  const order = readingOrder(model);
  const at = order.indexOf(page.path);
  const near = (path, rel) => {
    if (!path) return "";
    const twin = path === "changelog.html" ? { title: words.changelog } : (() => { const slug = path.slice(7, -5); return model.guides.find((one) => one.slug === slug && one.lang === lang) ?? model.english.find((one) => one.slug === slug); })();
    return `<a href="${hrefFrom(from, pagePath(lang, path))}" rel="${rel}"><span>${escapeHtml(rel === "prev" ? words.previous : words.next)}</span>${escapeHtml(twin.title)}</a>`;
  };
  const parts = [
    `<p class="docs-crumbs" data-pagefind-ignore><span>${escapeHtml(words[guide.section])}</span></p>`,
    `<h1>${escapeHtml(guide.title)}</h1>`,
    translated || !words.untranslated ? "" : `<p class="docs-note">${escapeHtml(words.untranslated)}</p>`,
    guide.description ? `<p class="docs-lead"${translated || lang === "en" ? "" : ` lang="en"`}>${escapeHtml(guide.description)}</p>` : "",
    tops.length >= 3 ? `<div class="docs-toc" role="navigation" aria-label="${escapeHtml(words.onThisPage)}"><strong>${escapeHtml(words.onThisPage)}</strong><ul>${tops.map((heading) => `<li><a href="#${escapeHtml(heading.id)}">${escapeHtml(heading.text)}</a></li>`).join("")}</ul></div>` : "",
    `<div${translated || lang === "en" ? "" : ` lang="en"`}>${body}</div>`,
    `<div class="docs-pager" role="navigation" aria-label="${escapeHtml(`${words.previous} / ${words.next}`)}">${near(order[at - 1], "prev")}${near(order[at + 1], "next")}</div>`,
    metaLine(model, words, { source: `${model.site.repoUrl}/blob/main/${guide.file}`, edit: `${model.site.repoUrl}/edit/main/${guide.file}` }),
  ];
  const markdown = absoluteLinks(model, `# ${guide.title}\n\n${guide.description}\n\n${guide.body.trim()}\n`);
  const markdownWithPictures = markdown.replace(/(!\[[^\]]*\]\()([^)\s]+)(\))/g, (whole, before, href, after) => {
    const absolute = posix.normalize(posix.join(posix.dirname(guide.file), href));
    return /^(https?:|data:)/.test(href) || !absolute.startsWith("docs/images/") ? whole : `${before}${model.site.docsUrl}${absolute.slice(5)}${after}`;
  });
  return { ...page, html: frame(model, page, words, parts.filter(Boolean).join("\n          ")), markdown: markdownWithPictures };
}
function changelogPage(model, lang) {
  const words = DOCS_WORDS[lang];
  const page = { lang, path: "changelog.html", title: words.changelog, description: `${words.changelog}: ${model.site.pkg.name}`, section: words.changelog };
  const file = join(model.site.repositoryRoot, "CHANGELOG.md");
  const text = existsSync(file) ? read(file).replace(/^# .*\n/, "") : "";
  const body = renderMarkdown(text, { resolve: (href) => (/^(https?:|mailto:|#)/.test(href) ? href : `${model.site.repoUrl}/blob/main/${href.replace(/^\.\//, "")}`) });
  const parts = [`<h1>${escapeHtml(words.changelog)}</h1>`, lang === "en" ? "" : `<p class="docs-note">${escapeHtml(words.untranslated.replace(/ガイド/, "変更履歴"))}</p>`, `<div${lang === "en" ? "" : ` lang="en"`}>${body}</div>`, metaLine(model, words, { source: `${model.site.repoUrl}/blob/main/CHANGELOG.md`, edit: `${model.site.repoUrl}/edit/main/CHANGELOG.md` })];
  return { ...page, html: frame(model, page, words, parts.filter(Boolean).join("\n          ")), markdown: `# Changelog\n\n${text.trim()}\n` };
}
function searchPage(model, lang) {
  const words = DOCS_WORDS[lang];
  const page = { lang, path: "search.html", title: words.searchTitle, description: words.searchIntro, indexed: false, script: searchScript(words, model.site.didYouMean !== false) };
  const parts = [
    `<h1>${escapeHtml(words.searchTitle)}</h1>`,
    `<p>${escapeHtml(words.searchIntro)}</p>`,
    `<form id="docs-search-form" class="docs-search-big" role="search" hidden><label class="fam-sr" for="docs-q">${escapeHtml(words.searchLabel)}</label><input id="docs-q" class="fam-field" type="search" name="q" placeholder="${escapeHtml(words.searchPlaceholder)}" autocomplete="off" /><button class="fam-button" type="submit">${escapeHtml(words.search)}</button></form>`,
    `<p id="docs-noscript" class="docs-note">${escapeHtml(words.searchNoScript)}</p>`,
    `<p id="docs-status" role="status" aria-live="polite"></p>`,
    `<ol id="docs-results" class="docs-results"></ol>`,
  ];
  return { ...page, html: frame(model, page, words, parts.join("\n          ")) };
}
function homePage(model, lang, outputs) {
  const words = DOCS_WORDS[lang];
  const { site } = model;
  const page = { lang, path: "index.html", title: fill(words.homeTitle, { name: site.name }), description: site.pitch[lang], section: words.home };
  const from = pagePath(lang, page.path);
  const titleOf = (guide) => (model.guides.find((one) => one.slug === guide.slug && one.lang === lang) ?? guide);
  const card = (path, title, text) => `<li><a href="${hrefFrom(from, pagePath(lang, path))}"><b>${escapeHtml(title)}</b><span>${escapeHtml(text)}</span></a></li>`;
  const guideCards = (section) => model.english.filter((guide) => guide.section === section).map((guide) => card(`guides/${guide.slug}.html`, titleOf(guide).title, titleOf(guide).description)).join("");
  const shown = model.english.find((guide) => guide.slug === site.home);
  const guide = shown && titleOf(shown);
  const foreign = guide && guide.lang !== lang ? ` lang="${guide.lang}"` : "";
  const parts = [
    `<p class="docs-crumbs">${escapeHtml(page.title)}</p>`,
    `<h1>${escapeHtml(site.headline)}</h1>`,
    guide ? "" : `<p class="docs-lead">${escapeHtml(site.pitch[lang])}</p>`,
    guide ? `<div${foreign}>${guideBody(model, guide, lang, from, outputs, { ids: new Map(["install", "start-here", "reference", "guides"].map((id) => [id, 1])) })}</div>` : "",
    guide ? "" : `<h2 id="install">${escapeHtml(words.install)}</h2>`,
    guide ? "" : `<pre><code>${escapeHtml(`npm install ${site.pkg.name}`)}</code></pre>`,
    `<h2 id="start-here">${escapeHtml(words.startHere)}</h2>`,
    `<ul class="docs-cards">${guideCards("tutorial")}</ul>`,
    `<h2 id="reference">${escapeHtml(words.entryPoints)}</h2>`,
    `<div class="fam-table-box"><table><thead><tr><th>${escapeHtml(words.importLine)}</th><th>${escapeHtml(words.summaryCol)}</th>${site.sizes ? `<th data-number="true">${escapeHtml(words.sizeCol)}</th>` : ""}</tr></thead><tbody>${model.reference.entries.map((entry) => `<tr><td><a href="${hrefFrom(from, pagePath(lang, `api/${entry.slug}/index.html`))}"><code>${escapeHtml(entry.importPath).replace(/\//g, "/<wbr>")}</code></a><br><span class="fam-muted">${escapeHtml(entry.title[lang])} · ${escapeHtml(fill(words.allExports, { n: entry.names.length }))}</span></td><td${lang === "en" ? "" : ` lang="en"`}>${docMarkdown(model, page, firstSentence(entry.doc || "")).replace(/^<p>|<\/p>\n?$/g, "")}</td>${site.sizes ? `<td data-number="true">${site.sizes.entries[entry.key] ? escapeHtml(sizeText(site.sizes.entries[entry.key].gzip) + (site.sizes.entries[entry.key].chunks ? ` ${fill(words.sizeLazy, { count: site.sizes.entries[entry.key].chunks.count })}` : "")) : ""}</td>` : ""}</tr>`).join("")}</tbody></table></div>`,
    `<h2 id="guides">${escapeHtml(words.guides)}</h2>`,
    ...["how-to", "explanation", "learn", "troubleshooting", "upgrading"].map((section) => (model.english.some((guide) => guide.section === section) ? `<h3 id="${section}">${escapeHtml(words[section])}</h3><ul class="docs-cards">${guideCards(section)}</ul>` : "")),
    `<ul class="docs-cards">${card("changelog.html", words.changelog, fill(words.madeFrom, { name: site.pkg.name, version: site.pkg.version }))}${`<li><a href="${posix.relative(posix.dirname(`docs/${from}`), "api.html")}"><b>${escapeHtml(words.apiIndex)}</b><span>api.html</span></a></li>`}${`<li><a href="${posix.relative(posix.dirname(`docs/${from}`), "llms.txt")}"><b>${escapeHtml(words.llms)}</b><span>llms.txt · llms-full.txt</span></a></li>`}</ul>`,
  ];
  const markdown = [`# ${site.name} documentation`, "", site.pitch.en, "", `\`npm install ${site.pkg.name}\``, ""].join("\n");
  return { ...page, html: frame(model, page, words, parts.filter(Boolean).join("\n          ")), markdown };
}
/** api.html, the old one-page reference: every old anchor (`<entry>-<name>`) still exists and links to its new page. */
function apiIndexPage(model) {
  const { site } = model;
  const words = DOCS_WORDS.en;
  const title = fill(words.apiTitle, { name: site.name });
  const anchor = (entry, name) => `${entry.slug}-${name}`;
  const sections = model.reference.entries.map((entry) => `<section class="api-entry" id="${anchor(entry, "")}"><h2><a href="docs/api/${entry.slug}/index.html"><code>${escapeHtml(entry.importPath)}</code></a></h2>
        ${entry.names.map((one) => { const item = model.reference.items.find((candidate) => candidate.name === one.name && (candidate.entry === entry.key || candidate.alsoIn.includes(entry.importPath))); return item ? `<article id="${anchor(entry, one.name)}"><h3><a href="docs/${item.page}"><code>${escapeHtml(one.name)}</code></a>${kindBadge(words, item.kind)}</h3>${renderMarkdown(firstSentence(item.summary), { resolve: () => null })}</article>` : ""; }).join("\n        ")}
      </section>`).join("\n      ");
  const { header, footer } = headerAndFooter(site, "en", words, { home: "docs/index.html", demo: "index.html", twins: { en: "api.html", ja: "docs/ja/index.html" } });
  return `<!doctype html>
<html lang="en" data-docs-root="docs/">
  <head>
    ${familyHeadFor(site, { title: `${title} · ${site.headline}`, description: words.apiIntro, ogTitle: site.headline })}${model.reference.entries.length === 0 ? `\n    <meta name="robots" content="noindex" />` : ""}
    <link rel="icon" href="${site.icon}" />
    <link rel="stylesheet" href="docs/family.css" />
    <link rel="stylesheet" href="docs/docs.css" />
  </head>
  <body>
    <a class="docs-skip" href="#content">${escapeHtml(words.skip)}</a>
    <div class="docs-page">
      ${header}
      <main id="content" class="docs-content" tabindex="-1">
        <p class="docs-crumbs"><a href="docs/index.html">${escapeHtml(fill(words.homeTitle, { name: site.name }))}</a></p>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(words.apiIntro)}</p>
        ${sections}
      </main>
      ${footer}
    </div>
    <script>${site.inFamily ? FAMILY_SCRIPT : ""}${docsScript(site.id, words)}</script>${site.inFamily && model.kazokuParts ? `\n    <script type="module" src="kazoku-parts.js"></script>` : ""}
  </body>
</html>
`;
}
/** llms.txt and llms-full.txt (llmstxt.org): a site map, and every page as Markdown in one file. */
function llmsFiles(model, pages) {
  const { site } = model;
  const md = (path) => `${site.docsUrl}${path.replace(/\.html$/, ".md")}`;
  const guides = GUIDE_SECTIONS.flatMap((section) => model.english.filter((guide) => guide.section === section).map((guide) => `- [${guide.title}](${md(`guides/${guide.slug}.html`)}): ${guide.description}`));
  const reference = model.reference.entries.flatMap((entry) => [`- [${entry.importPath}](${md(`api/${entry.slug}/index.html`)}): ${firstSentence(entry.doc || entry.title.en)}`]);
  const short = [
    `# ${site.headline}`, "", `> ${site.pkg.description}`, "",
    `Install with \`npm install ${site.pkg.name}\`. Every page below is also an HTML page at the same address ending in .html; the documentation's home is ${site.docsUrl}. The examples on the reference pages are run when the site is built, and what they print is shown under them.`, "",
    "## Guides", "", ...guides, "", "## Reference", "", ...reference, "", "## Optional", "",
    `- [Changelog](${md("changelog.html")}): every release`, `- [Every export, in full](${site.siteUrl}llms-full.txt)`, `- [Source](${site.repoUrl})`, "",
  ].join("\n");
  const english = pages.filter((page) => page.lang === "en" && page.markdown);
  const full = [`# ${site.headline}: the whole documentation`, "", `> ${site.pkg.description}`, "", ...english.map((page) => `<!-- ${site.docsUrl}${page.path} -->\n\n${page.markdown.trim()}\n`)].join("\n");
  return { short, full };
}
/** Make the site's docs under `out` (site/ by default). Throws on any problem, any failed example, or a search index that could not be built. */
export async function buildDocsSite({ root = process.cwd(), out = join(root, "site"), log = console.log, search = true } = {}) {
  const model = modelOf(root);
  const docs = join(out, "docs");
  // The folder is emptied, so it must not be the one the guides are written in, by that name or another (a link, other letter case).
  const identity = (folder) => {
    if (!existsSync(folder)) return resolve(folder);
    const { dev, ino } = statSync(folder);
    return `${dev}:${ino}`;
  };
  if ([root, model.site.repositoryRoot].some((folder) => identity(docs) === identity(join(folder, "docs")))) throw new Error(`The site cannot be built in ${out}: ${docs} holds the package's own guides, and the build empties it.`);
  const problems = docsProblems(root, model);
  if (problems.length > 0) throw new Error(`The docs have ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n- ${problems.join("\n- ")}`);
  const outputs = await runExamples(model, { log });
  rmSync(docs, { recursive: true, force: true });
  mkdirSync(docs, { recursive: true });
  const familyCss = [join(out, "family.css"), join(root, "demo", "family.css"), familyCssPath()].find((path) => existsSync(path));
  cpSync(familyCss, join(docs, "family.css"));
  writeFileSync(join(docs, "docs.css"), DOCS_CSS);
  model.kazokuParts = existsSync(join(out, "kazoku-parts.js"));
  model.ownScript = model.site.script !== null && existsSync(join(out, model.site.script));
  if (model.site.script !== null && !model.ownScript) log(`note docs/site.json names the script ${model.site.script}, and it is not in the built site`);
  if (existsSync(join(root, "docs", "images"))) cpSync(join(root, "docs", "images"), join(docs, "images"), { recursive: true });
  const pages = [];
  for (const lang of LANGS) {
    pages.push(homePage(model, lang, outputs), searchPage(model, lang), changelogPage(model, lang));
    for (const entry of model.reference.entries) pages.push(entryPage(model, entry, lang));
    for (const item of model.reference.items) pages.push(itemPage(model, item, lang, outputs));
    for (const guide of model.english) pages.push(guidePage(model, guide, lang, outputs));
  }
  for (const page of pages) {
    const file = join(docs, pagePath(page.lang, page.path));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page.html);
    if (page.markdown && page.lang === "en") writeFileSync(file.replace(/\.html$/, ".md"), page.markdown);
  }
  if (model.site.didYouMean !== false) await writeDidYouMean(model, pages, docs, Array.isArray(model.site.didYouMean) ? model.site.didYouMean : []);
  writeFileSync(join(out, "api.html"), apiIndexPage(model));
  const llms = llmsFiles(model, pages);
  writeFileSync(join(out, "llms.txt"), llms.short);
  writeFileSync(join(out, "llms-full.txt"), llms.full);
  const missing = model.english.filter((guide) => !model.guides.some((one) => one.slug === guide.slug && one.lang === "ja")).map((guide) => guide.file);
  if (missing.length > 0) log(`note ${missing.length} guide${missing.length === 1 ? " has" : "s have"} no Japanese yet and show${missing.length === 1 ? "s" : ""} the English: ${missing.join(", ")}`);
  if (search) {
    const pagefind = await import("pagefind");
    const { index, errors } = await pagefind.createIndex({});
    if (errors?.length) throw new Error(`Pagefind: ${errors.join("; ")}`);
    const added = await index.addDirectory({ path: docs });
    if (added.errors?.length) throw new Error(`Pagefind: ${added.errors.join("; ")}`);
    const written = await index.writeFiles({ outputPath: join(docs, "pagefind") });
    if (written.errors?.length) throw new Error(`Pagefind: ${written.errors.join("; ")}`);
    await pagefind.close();
    log(`ok   search index: ${added.page_count} pages`);
  }
  log(`ok   ${pages.length} pages in ${toPosix(relative(root, docs))}/, api.html, llms.txt and llms-full.txt`);
  const map = writeSitemap({ out, siteUrl: model.site.siteUrl });
  const wrong = sitemapProblems({ out, siteUrl: model.site.siteUrl });
  if (wrong.length > 0) throw new Error(`The site map has ${wrong.length} problem${wrong.length === 1 ? "" : "s"}:\n- ${wrong.join("\n- ")}`);
  log(`ok   sitemap.xml: ${map.addresses} addresses, ${sizeText(map.bytes)}`);
  return { pages, model };
}
// The command line: build, check or size.

/**
 * Run one command of `kazoku-docs-site` for the package in `root`: `build`, `check`, or `size` with `--write`.
 * Throws, with the reason, if the docs have a problem or the command is unknown.
 * @param {string[]} argv The arguments after the command name.
 * @param {string} root The package's folder.
 * @returns {Promise<void>}
 */
export async function runDocsSite(argv = [], root = process.cwd()) {
  const [command = "build", ...rest] = argv;
  if (command === "build") await buildDocsSite({ root });
  else if (command === "check") {
    const model = modelOf(root);
    const problems = docsProblems(root, model);
    const out = join(root, "site");
    // The map can only be checked on a built site.
    if (existsSync(join(out, "sitemap.xml"))) problems.push(...sitemapProblems({ out, siteUrl: model.site.siteUrl }));
    if (problems.length > 0) throw new Error(`The docs have ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n- ${problems.join("\n- ")}`);
    await runExamples(model, { log: console.log });
    console.log("ok   the docs have no problem");
  } else if (command === "size") {
    const measured = await measureBundles(root);
    for (const [key, size] of Object.entries(measured.entries)) console.log(`${key.padEnd(24)} ${String(size.minified).padStart(8)} B minified  ${sizeText(size.gzip).padStart(9)} gzipped`);
    if (rest.includes("--write")) {
      writeFileSync(join(root, "docs", "bundle-size.json"), `${JSON.stringify(measured, null, 2)}\n`);
      console.log("wrote docs/bundle-size.json; the README's badge is:");
      console.log(sizeBadge(packageOf(root), measured.entries["."]?.gzip ?? Object.values(measured.entries)[0].gzip));
    }
  } else throw new Error(`Unknown command ${command}: build, check, or size [--write]`);
}
