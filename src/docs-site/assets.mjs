// The stylesheet and the two scripts written beside the pages. Part of docs-site (see index.mjs).
import { sortTables, tableOrder } from "./sort-tables.mjs";

/** The stylesheet of the docs, written next to the pages as docs.css. It uses the family's variables. */
export const DOCS_CSS = `/* The documentation site: made by kazoku-ui's docs-site, over the family's family.css. */
.docs-page { max-width: 1240px; margin: 0 auto; padding: 20px 16px 40px; }
.docs-page > * { min-width: 0; max-width: 100%; }
.docs-page .intro { min-height: 0; flex: 1 1 20rem; }
.docs-page [data-help-switch] { display: none; }
/* family.css draws .lang as a tray for a row of language buttons; here it holds one button. */
header .lang { padding: 0; background: none; }
header .lang .lang-opener { font: inherit; font-size: .9rem; font-weight: 600; color: inherit; background: var(--control); border: 1px solid var(--control-line); border-radius: var(--control-radius); min-width: var(--control-height); min-height: var(--control-height); padding: 0 13px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; }
.lang-opener svg { width: 18px; height: 18px; }
#docs-lang { box-sizing: border-box; width: max-content; min-width: 11rem; max-width: calc(100vw - 16px); padding: 5px; border: 1px solid var(--rule); border-radius: calc(var(--control-radius) + 3px); background: var(--surface); color: var(--ink); box-shadow: 0 8px 28px rgb(0 0 0 / 22%); }
.docs-skip { position: absolute; left: 16px; top: -100px; z-index: 20; background: var(--surface); color: var(--ink); border: 2px solid var(--accent); border-radius: 10px; padding: 10px 14px; font-weight: 600; }
.docs-skip:focus { top: 8px; }
.docs-brand { margin: 0; font-size: 3rem; line-height: 3.25rem; font-weight: 700; letter-spacing: -.03em; color: var(--ink); }
header p.docs-brand { color: var(--ink); margin: 0; }
.docs-brand a { text-decoration: none; }
.docs-brand span { display: inline-block; font-size: 1.75rem; line-height: 1; font-weight: 400; letter-spacing: 0; color: var(--muted); margin-left: 8px; }
@media (max-width: 479px) { .docs-brand { font-size: 2.25rem; line-height: 2.5rem; } .docs-brand span { font-size: 1.25rem; margin-left: 6px; } }
#docs-lang a { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: var(--control-height); padding: 0 10px; border-radius: calc(var(--control-radius) - 2px); color: var(--ink); font-size: .85rem; font-weight: 500; line-height: 1.4; text-decoration: none; }
#docs-lang a:is(:hover, :focus-visible) { background: color-mix(in srgb, var(--ink) 9%, transparent); }
#docs-lang a[aria-current="true"] { font-weight: 700; }
#docs-lang a[aria-current="true"]::after { content: ""; flex: none; width: 5px; height: 10px; margin: -3px 3px 0 0; border: solid var(--on); border-width: 0 2px 2px 0; rotate: 45deg; }
#docs-lang .english { margin-inline-start: auto; color: color-mix(in srgb, var(--ink), var(--surface) 25%); font-weight: 400; }
.docs-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; align-items: start; }
@media (min-width: 960px) { .docs-layout { grid-template-columns: 320px minmax(0, 1fr); gap: 36px; } }
.docs-menu > summary { min-height: var(--control-height); display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 600; border: 1px solid var(--control-line); border-radius: var(--control-radius); padding: 0 13px; background: var(--control); list-style: none; }
.docs-menu > summary::-webkit-details-marker { display: none; }
.docs-menu > summary::before { content: "☰"; }
@media (min-width: 960px) {
  .docs-menu { position: sticky; top: 12px; max-height: calc(100vh - 24px); overflow-y: auto; overscroll-behavior: contain; }
  .docs-menu > summary { display: none; }
}
nav.docs-side { display: block; font-size: .92rem; padding: 10px 2px 4px; }
nav.docs-side a { display: flex; align-items: center; min-height: 36px; border: 0; border-radius: 8px; padding: 4px 10px; font-weight: 400; font-size: inherit; text-decoration: none; color: inherit; overflow-wrap: normal; }
nav.docs-side a:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); border: 0; }
nav.docs-side a[aria-current="page"] { background: var(--felt); color: var(--felt-ink); font-weight: 600; }
nav.docs-side h2 { font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 18px 10px 4px; font-weight: 600; }
nav.docs-side ul { list-style: none; margin: 0; padding: 0; }
nav.docs-side ul ul { padding-left: 12px; border-left: 1px solid var(--rule); margin-left: 12px; }
nav.docs-side details > summary { min-height: 36px; display: flex; align-items: center; gap: 6px; padding: 4px 10px; cursor: pointer; border-radius: 8px; list-style: none; overflow-wrap: anywhere; }
nav.docs-side details > summary::-webkit-details-marker { display: none; }
nav.docs-side details > summary::before { content: "▸"; color: var(--muted); }
nav.docs-side details[open] > summary::before { content: "▾"; }
nav.docs-side details > summary code, nav.docs-side a code { font-size: .82rem; }
nav.docs-side .docs-entry-code { color: var(--muted); font-family: var(--mono); font-size: .78rem; margin-left: auto; padding-left: 6px; white-space: nowrap; }
.docs-search { display: flex; gap: 6px; align-items: center; margin: 4px 0 12px; }
.docs-search input { flex: 1 1 auto; width: 100%; }
.docs-search button, .docs-search-big button { white-space: nowrap; flex: none; }
.docs-content { min-width: 0; line-height: 1.6; max-width: 80ch; }
.docs-content:focus-visible { outline: none; }
.docs-layout > main.docs-content { margin: 0; padding: 0 0 20px; width: 100%; }
.docs-page > main.docs-content { margin: 0 auto; padding: 0 0 20px; }
.docs-content > * { max-width: 100%; }
.docs-content h1 { font-size: 1.9rem; line-height: 1.2; margin: 6px 0 10px; overflow-wrap: anywhere; letter-spacing: -.01em; }
.docs-content h2 { font-size: 1.3rem; margin: 36px 0 8px; padding-top: 18px; border-top: 1px solid var(--rule); overflow-wrap: anywhere; }
.docs-content h3 { font-size: 1.08rem; margin: 26px 0 6px; overflow-wrap: anywhere; }
.docs-content h4 { font-size: 1rem; margin: 20px 0 6px; }
.docs-content p, .docs-content ul, .docs-content ol { margin: 0 0 14px; overflow-wrap: anywhere; }
.docs-content li { margin: 3px 0; }
.docs-content a { color: inherit; text-underline-offset: 2px; }
.docs-content a:hover { color: var(--accent); }
.docs-content :not(pre) > code, .docs-content a > code { font-size: .88em; background: color-mix(in srgb, var(--ink) 7%, transparent); border-radius: 5px; padding: 1px 5px; overflow-wrap: anywhere; }
.docs-content blockquote { margin: 0 0 14px; padding: 8px 14px; border-left: 4px solid var(--felt); background: var(--surface); border-radius: 0 10px 10px 0; }
.docs-content blockquote > :last-child { margin-bottom: 0; }
.docs-content .fam-table-box { margin: 0 0 16px; }
.docs-content img { display: block; max-width: 100%; height: auto; margin: 0 0 16px; border-radius: 10px; border: 1px solid var(--rule); }
.docs-content table code { white-space: normal; overflow-wrap: break-word; }
.docs-content td, .docs-content th { overflow-wrap: break-word; }
/* Headings keep the letters they were written with: the names of packages and options are among them. */
.docs-content th { font-size: .85rem; letter-spacing: 0; text-transform: none; }
.docs-sort { font: inherit; letter-spacing: inherit; text-transform: inherit; text-align: inherit; color: inherit; background: none; border: 0; border-radius: 6px; margin: -4px -6px; padding: 4px 6px; min-width: 24px; min-height: 24px; cursor: pointer; }
.docs-sort::after { content: "\u00a0↕"; content: "\u00a0↕" / ""; font-weight: 400; color: var(--muted); }
.docs-sort:hover, .docs-sort:hover::after { color: var(--accent); }
.docs-sort:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
[aria-sort="ascending"] > .docs-sort::after { content: "\u00a0↑"; content: "\u00a0↑" / ""; font-weight: 700; color: var(--accent); }
[aria-sort="descending"] > .docs-sort::after { content: "\u00a0↓"; content: "\u00a0↓" / ""; font-weight: 700; color: var(--accent); }
@media print { .docs-sort::after { display: none; } }
.docs-content h1 code { background: none; padding: 0; font-size: 1em; }
.docs-code { margin: 0 0 16px; display: grid; gap: 0; }
.docs-code pre { margin: 0; }
.docs-code pre + pre { border-top-left-radius: 0; border-top-right-radius: 0; }
.docs-code pre:has(+ pre) { border-bottom-left-radius: 0; border-bottom-right-radius: 0; border-bottom-style: dashed; }
.docs-output { background: color-mix(in srgb, var(--ink) 4%, var(--surface)); color: var(--ink); }
.docs-output::before { content: attr(aria-label); display: none; }
.docs-tabs { margin: 0 0 16px; }
.docs-tabs .docs-code { margin: 0; }
.docs-tab-panel + .docs-tab-panel { margin-top: 12px; }
.docs-tabs [role="tabpanel"] { margin-top: 0; }
.docs-tab-name { margin: 0 0 4px; font-size: .85rem; font-weight: 600; color: var(--muted); }
.docs-tabs [role="tablist"] { display: flex; flex-wrap: wrap; gap: 2px; margin: 0 0 8px; border-bottom: 1px solid var(--rule); }
.docs-tabs [role="tab"] { font: inherit; font-size: .9rem; font-weight: 600; color: var(--muted); background: transparent; border: 0; border-bottom: 3px solid transparent; border-radius: 8px 8px 0 0; min-width: 44px; min-height: 44px; margin-bottom: -1px; padding: 0 14px; cursor: pointer; }
.docs-tabs [role="tab"]:hover { color: var(--ink); background: color-mix(in srgb, var(--ink) 7%, transparent); }
.docs-tabs [role="tab"][aria-selected="true"] { color: var(--ink); border-bottom-color: var(--accent); }
.docs-tabs [role="tab"]:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
.docs-tabs [role="tabpanel"]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 10px; }
.docs-crumbs { font-size: .85rem; color: var(--muted); margin: 0 0 4px; display: flex; flex-wrap: wrap; gap: 4px 8px; }
.docs-crumbs a { color: inherit; }
.docs-lead { font-size: 1.08rem; color: var(--ink); }
.docs-kind { font-family: var(--font); font-size: .78rem; vertical-align: middle; margin-left: 8px; }
.docs-signature { margin: 0 0 14px; white-space: pre-wrap; overflow-wrap: anywhere; }
.docs-import { margin: 0 0 6px; }
.docs-meta { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 26px 0 0; padding-top: 14px; border-top: 1px solid var(--rule); font-size: .85rem; color: var(--muted); }
.docs-meta a, .docs-meta span { color: inherit; display: inline-flex; align-items: center; min-height: 44px; }
.docs-note { border: 1px solid var(--rule); border-left: 4px solid var(--gold); background: var(--surface); border-radius: 10px; padding: 10px 14px; margin: 0 0 16px; font-size: .92rem; }
.docs-cards { list-style: none; margin: 0 0 18px; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 10px; }
.docs-cards a { display: grid; gap: 4px; height: 100%; border: 1px solid var(--rule); border-radius: 14px; padding: 12px 14px; text-decoration: none; background: var(--surface); }
.docs-cards a:hover { border-color: var(--ink); color: inherit; }
.docs-cards b { font-size: 1rem; }
.docs-cards span { color: var(--muted); font-size: .88rem; line-height: 1.45; }
.docs-toc { border: 1px solid var(--rule); border-radius: 12px; padding: 8px 14px; margin: 0 0 16px; background: var(--surface); font-size: .9rem; }
.docs-toc ul { margin: 6px 0 4px; padding-left: 18px; }
.docs-pager { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 10px; margin: 30px 0 0; }
.docs-pager a { border: 1px solid var(--rule); border-radius: 12px; padding: 10px 14px; text-decoration: none; display: grid; gap: 2px; min-height: 44px; }
.docs-pager a:hover { border-color: var(--ink); }
.docs-pager span { font-size: .78rem; color: var(--muted); }
.docs-pager a[rel="next"] { text-align: right; }
.docs-results { list-style: none; margin: 14px 0 0; padding: 0; display: grid; gap: 10px; }
.docs-results li { border: 1px solid var(--rule); border-radius: 12px; padding: 10px 14px; background: var(--surface); }
.docs-results a { font-weight: 600; }
.docs-results p { margin: 4px 0 0; font-size: .9rem; color: var(--muted); }
.docs-results mark { background: color-mix(in srgb, var(--gold) 45%, transparent); color: inherit; border-radius: 3px; }
.docs-results .docs-where { font-size: .75rem; letter-spacing: .05em; text-transform: uppercase; color: var(--muted); margin: 0 0 2px; }
.docs-suggest { display: block; margin-top: 6px; font-size: 1.05rem; }
.docs-suggest a { font-weight: 600; display: inline-block; padding: 6px 0; }
.docs-search-big { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 8px; }
.docs-search-big input { flex: 1 1 220px; }
.tk-c { color: var(--muted); font-style: italic; }
.tk-s { color: #2f6b45; }
.tk-k { color: #a33b25; font-weight: 600; }
.tk-n { color: #6a4bb0; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .tk-s { color: #7fcf98; } :root:not([data-theme="light"]) .tk-k { color: #f08a6c; } :root:not([data-theme="light"]) .tk-n { color: #c2a8ff; } }
:root[data-theme="dark"] .tk-s { color: #7fcf98; }
:root[data-theme="dark"] .tk-k { color: #f08a6c; }
:root[data-theme="dark"] .tk-n { color: #c2a8ff; }
`;
/** The script on every page: it saves the language choice, collapses the menu on phones, lets the keyboard reach a code box that scrolls, shows one block of a tab set at a time, and focuses search on /. */
export const docsScript = (id, words) => `(function docsPage() {
  document.querySelectorAll("header .lang a[data-lang]").forEach(function (link) {
    link.addEventListener("click", function () { try { localStorage.setItem(${JSON.stringify(`${id}.page.lang`)}, link.dataset.lang); } catch (error) { /* Not saved; still followed. */ } });
  });
  var menu = document.querySelector(".docs-menu");
  if (menu !== null && !matchMedia("(min-width: 960px)").matches) menu.open = false;
  var boxes = new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
      var box = entry.target;
      if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
      else box.removeAttribute("tabindex");
    });
  });
  document.querySelectorAll(".docs-content pre").forEach(function (box) { boxes.observe(box); });
  var tabKey = ${JSON.stringify(`${id}.tabs.`)} + location.pathname;
  var sets = [];
  var pick = function (name) {
    sets.forEach(function (set) { set.show(name); });
  };
  document.querySelectorAll(".docs-tabs").forEach(function (box, n) {
    var panels = Array.prototype.filter.call(box.children, function (child) { return child.classList.contains("docs-tab-panel"); });
    var list = document.createElement("div");
    list.setAttribute("role", "tablist");
    for (var before = box.previousElementSibling; before !== null; before = before.previousElementSibling) {
      if (/^H[2-6]$/.test(before.tagName)) { if (before.id) list.setAttribute("aria-labelledby", before.id); break; }
    }
    var tabs = panels.map(function (panel, index) {
      var name = panel.querySelector(".docs-tab-name");
      var tab = document.createElement("button");
      tab.type = "button";
      tab.id = "docs-tab-" + n + "-" + index;
      tab.setAttribute("role", "tab");
      tab.textContent = name.textContent;
      panel.id = "docs-tabpanel-" + n + "-" + index;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
      tab.setAttribute("aria-controls", panel.id);
      name.hidden = true;
      list.appendChild(tab);
      return tab;
    });
    box.insertBefore(list, box.firstChild);
    var set = {
      show: function (name) {
        var chosen = tabs.filter(function (tab) { return tab.textContent === name; })[0];
        if (chosen === undefined) return;
        tabs.forEach(function (tab, index) {
          var on = tab === chosen;
          tab.setAttribute("aria-selected", on ? "true" : "false");
          tab.tabIndex = on ? 0 : -1;
          panels[index].hidden = !on;
        });
      },
    };
    set.show(tabs[0].textContent);
    sets.push(set);
    var choose = function (tab) {
      var top = tab.getBoundingClientRect().top;
      pick(tab.textContent);
      window.scrollBy(0, tab.getBoundingClientRect().top - top);
      try { localStorage.setItem(tabKey, tab.textContent); } catch (error) { /* Not saved; still shown. */ }
    };
    list.addEventListener("click", function (event) {
      var tab = event.target.closest("[role=tab]");
      if (tab !== null) choose(tab);
    });
    list.addEventListener("keydown", function (event) {
      var at = tabs.indexOf(document.activeElement);
      if (at < 0) return;
      var to = event.key === "ArrowRight" ? (at + 1) % tabs.length : event.key === "ArrowLeft" ? (at - 1 + tabs.length) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
      if (to < 0) return;
      event.preventDefault();
      choose(tabs[to]);
      tabs[to].focus();
    });
  });
  if (sets.length > 0) {
    try { var kept = localStorage.getItem(tabKey); if (kept) pick(kept); } catch (error) { /* No storage: the first tab is shown. */ }
  }
  // The language list opens under its button, as kazoku-language-picker's does.
  var languages = document.getElementById("docs-lang");
  if (languages !== null) {
    var globe = document.querySelector(".lang-opener");
    var place = function () {
      languages.style.cssText = "";
      var at = globe.getBoundingClientRect();
      var wide = document.documentElement.clientWidth;
      var width = languages.offsetWidth;
      var right = Math.min(at.right, wide - 8);
      // Before it is shown the list has no width to measure, so CSS moves it left by its own width.
      languages.style.cssText = "position: absolute; inset: auto; margin: 0; translate: " + (width === 0 ? "max(-100%, " + Math.round(8 - right) + "px)" : "none") + "; left: " + Math.round((width === 0 ? right : Math.max(8, right - width)) + window.scrollX) + "px; top: " + Math.round(at.bottom + 6 + window.scrollY) + "px";
    };
    languages.addEventListener("beforetoggle", function (event) { if (event.newState === "open") place(); });
    languages.addEventListener("toggle", function (event) { if (event.newState === "open") place(); });
    window.addEventListener("resize", function () { if (languages.matches(":popover-open")) place(); });
  }
  ${tableOrder}
  (${sortTables})(${JSON.stringify(words.sortColumn)});
  document.addEventListener("keydown", function (event) {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    var target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    var box = document.getElementById("docs-q") || document.getElementById("docs-side-q");
    if (box === null) return;
    if (menu !== null) menu.open = true;
    event.preventDefault();
    box.focus();
  });
})();`;
/** The search page's own script: Pagefind's index, loaded on first use, with results shown as a list. */
export const searchScript = (words, didYouMean = true) => `(function docsSearch() {
  var root = new URL("./", location.href);
  var form = document.getElementById("docs-search-form");
  var box = document.getElementById("docs-q");
  var list = document.getElementById("docs-results");
  var status = document.getElementById("docs-status");
  var WORDS = ${JSON.stringify({ none: words.searchNone, count: words.searchCount, one: words.searchOne, failed: words.searchFailed, suggest: words.searchSuggest })};
  var say = function (text, values) { return text.replace(/\\{(\\w+)\\}/g, function (all, key) { return key in values ? values[key] : all; }); };
  var loaded = null;
  var load = function () {
    if (loaded === null) loaded = import(new URL(${JSON.stringify("pagefind/pagefind.js")}, new URL(document.documentElement.dataset.docsRoot, location.href)).href).then(function (pagefind) {
      return pagefind.options({ baseUrl: new URL(document.documentElement.dataset.docsRoot, location.href).pathname }).then(function () { return pagefind; });
    });
    return loaded;
  };
${didYouMean ? `  // Under the count: the closest word of the site for a typed word that no page says, as a link that searches for it.
  var words = null;
  // A word that a shown title or excerpt says is a word of the site, so no file is needed to know it.
  var onScreen = function (query) {
    var shown = Array.from(list.querySelectorAll("a, a + p"), function (element) { return element.textContent; }).join("\\n").replace(/\\u200b/g, "").normalize("NFKC").toLowerCase();
    var typed = query.normalize("NFKC").toLowerCase().match(/[\\p{sc=Han}\\p{sc=Hiragana}\\p{sc=Katakana}ー々]+|[\\p{sc=Latin}\\p{M}\\p{N}]+/gu) || [];
    return typed.every(function (piece) {
      return /^[\\p{sc=Latin}\\p{M}\\p{N}]/u.test(piece) ? new RegExp("(^|[^\\\\p{L}\\\\p{N}])" + piece, "u").test(shown) : shown.includes(piece);
    });
  };
  var suggest = function (query, mine) {
    if (onScreen(query)) return;
    var home = new URL(document.documentElement.dataset.docsRoot, location.href);
    var lang = document.documentElement.lang;
    if (words === null) words = Promise.all([import(new URL("did-you-mean.js", home).href), import(new URL("did-you-mean-text-" + lang + ".js", home).href)]).then(function (files) {
      return { module: files[0], inText: files[0].knownIn(files[1].latin, files[1].japanese) };
    });
    words.then(function (loaded) {
      var word = loaded.module.didYouMean(query, loaded.module.words[lang], loaded.inText);
      if (word === undefined || mine !== turn) return;
      var link = document.createElement("a");
      var url = new URL(location.href);
      url.searchParams.set("q", word);
      link.href = url.pathname + url.search;
      link.textContent = word;
      link.addEventListener("click", function (event) { event.preventDefault(); box.value = word; box.focus(); run(word); });
      var parts = WORDS.suggest.split("{word}");
      var line = document.createElement("span");
      line.className = "docs-suggest";
      line.append(parts[0], link, parts[1] || "");
      status.append(line);
    }).catch(function () { /* Without the files, the page says only what the search found. */ });
  };
` : ""}  var turn = 0;
  var run = function (query) {
    var mine = (turn += 1);
    var url = new URL(location.href);
    if (query) url.searchParams.set("q", query); else url.searchParams.delete("q");
    history.replaceState(history.state, "", url.pathname + url.search);
    if (!query) { list.replaceChildren(); status.textContent = ""; return; }
    load().then(function (pagefind) { return pagefind.search(query); }).then(function (found) {
      return Promise.all(found.results.slice(0, 30).map(function (result) { return result.data(); })).then(function (pages) { return { total: found.results.length, pages: pages }; });
    }).then(function (answer) {
      if (mine !== turn) return;
      status.textContent = answer.total === 0 ? say(WORDS.none, { q: query }) : answer.total === 1 ? say(WORDS.one, { q: query }) : say(WORDS.count, { q: query, n: answer.total });
      list.replaceChildren.apply(list, answer.pages.map(function (page) {
        var item = document.createElement("li");
        if (page.meta.section) { var where = document.createElement("p"); where.className = "docs-where"; where.textContent = page.meta.section; item.appendChild(where); }
        var link = document.createElement("a");
        link.href = page.url;
        link.textContent = page.meta.title || page.url;
        item.appendChild(link);
        var excerpt = document.createElement("p");
        // Pagefind's excerpt is the page's own text, escaped, with <mark> around the matches.
        excerpt.innerHTML = page.excerpt;
        item.appendChild(excerpt);
        return item;
      }));
${didYouMean ? `      suggest(query, mine);
` : ""}    }).catch(function () { if (mine === turn) status.textContent = WORDS.failed; });
  };
  var timer = null;
  box.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { run(box.value.trim()); }, 160); });
  form.addEventListener("submit", function (event) { event.preventDefault(); run(box.value.trim()); });
  var asked = new URLSearchParams(location.search).get("q");
  if (asked) { box.value = asked; run(asked.trim()); }
  document.getElementById("docs-noscript").hidden = true;
  form.hidden = false;
})();`;
