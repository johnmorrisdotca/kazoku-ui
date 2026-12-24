// Markdown, rendered with its links resolved: guides, doc comments and the changelog all go through here. Part of docs-site (see index.mjs).
import { Marked } from "marked";

import { escapeHtml, slugOf } from "./text.mjs";

/** A small syntax highlighter for the example languages: comments, strings, numbers and keywords. */
const KEYWORDS = new Set("import export from const let var function return if else for of in while do new await async class extends type interface as typeof keyof readonly true false null undefined void this throw try catch finally switch case break continue default yield satisfies".split(" "));
export function highlight(code, lang) {
  if (!["ts", "tsx", "js", "jsx", "mjs", "json", "vue", "svelte"].includes(lang)) return escapeHtml(code);
  const pattern = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b)|([A-Za-z_$][\w$]*)/g;
  let out = "";
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    out += escapeHtml(code.slice(last, match.index));
    const [whole, comment, string, number, word] = match;
    if (comment) out += `<span class="tk-c">${escapeHtml(whole)}</span>`;
    else if (string) out += `<span class="tk-s">${escapeHtml(whole)}</span>`;
    else if (number) out += `<span class="tk-n">${escapeHtml(whole)}</span>`;
    else if (word && KEYWORDS.has(word)) out += `<span class="tk-k">${escapeHtml(whole)}</span>`;
    else out += escapeHtml(whole);
    last = match.index + whole.length;
  }
  return out + escapeHtml(code.slice(last));
}
/**
 * Renders Markdown as HTML. `resolve(href)` returns a link's URL, or null if the link is broken (which `problems` records);
 * `code(name)` returns the page for an export name in backticks, or null. Raw HTML is shown as text: a package
 * writes text, never markup. Headings get ids; `headingOffset` moves them down (a doc comment's ## under a page's ##).
 */
export function renderMarkdown(markdown, { resolve: resolveHref = (href) => href, image: imageSrc = (href) => href, code: codeLink = () => null, headingOffset = 0, ids = new Map(), headings = [], outputs = new Map() } = {}) {
  const idFor = (text) => {
    const base = slugOf(text) || "section";
    const count = ids.get(base) ?? 0;
    ids.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
  let block = 0;
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        const id = idFor(text.replace(/`/g, ""));
        const level = Math.min(6, depth + headingOffset);
        headings.push({ level, id, text: text.replace(/`/g, "") });
        return `<h${level} id="${escapeHtml(id)}">${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
      link({ href, title, tokens }) {
        const target = resolveHref(href);
        const inner = this.parser.parseInline(tokens);
        if (target === null) return inner;
        const external = /^https?:/.test(target);
        return `<a href="${escapeHtml(target)}"${title ? ` title="${escapeHtml(title)}"` : ""}${external ? ` rel="noopener"` : ""}>${inner}</a>`;
      },
      image({ href, title, text }) {
        const src = imageSrc(href);
        return src === null ? escapeHtml(text) : `<img src="${escapeHtml(src)}" alt="${escapeHtml(text)}"${title ? ` title="${escapeHtml(title)}"` : ""} loading="lazy" decoding="async">`;
      },
      codespan({ text }) {
        const page = codeLink(text.replace(/\(\)$/, ""));
        const code = `<code>${escapeHtml(text)}</code>`;
        return page ? `<a href="${escapeHtml(page)}">${code}</a>` : code;
      },
      code({ text, lang = "", tabs }) {
        const [language] = (lang ?? "").split(/\s+/);
        const output = outputs.get(block);
        block += 1;
        const html = `<div class="docs-code"><pre data-lang="${escapeHtml(language)}"><code>${highlight(text, language)}</code></pre>${output ? `<pre class="docs-output" aria-label="output"><code>${escapeHtml(output)}</code></pre>` : ""}</div>\n`;
        if (tabs === undefined) return html;
        return `${tabs.first ? `<div class="docs-tabs">\n` : ""}<div class="docs-tab-panel"><p class="docs-tab-name">${escapeHtml(tabOf(lang))}</p>${html}</div>\n${tabs.last ? "</div>\n" : ""}`;
      },
      html({ text }) {
        if (/^\s*(<!--[\s\S]*?-->\s*)+$/.test(text)) return "";
        return /^<br\s*\/?>$/i.test(text) ? "<br>" : escapeHtml(text);
      },
      table(token) {
        return `<div class="fam-table-box">${defaultTable.call(this, token)}</div>\n`;
      },
    },
  });
  const tokens = marked.lexer(markdown);
  for (const run of tabRuns(tokens)) if (run.length > 1) run.forEach((token, index) => { token.tabs = { first: index === 0, last: index === run.length - 1 }; });
  return marked.parser(tokens);
}
/** A fenced block's tab name from `tab="React"` in its info string, or null. */
export const tabOf = (info) => /(?:^|\s)tab="([^"]*)"/.exec(info ?? "")?.[1].trim() || null;
/** Finds runs of tabbed blocks among the top-level Markdown tokens: consecutive fenced blocks with tab names, separated only by blank lines. */
export function tabRuns(tokens) {
  const runs = [];
  let run = [];
  for (const token of [...tokens, { type: "end" }]) {
    if (token.type === "space") continue;
    if (token.type === "code" && tabOf(token.lang) !== null) { run.push(token); continue; }
    if (run.length > 0) runs.push(run);
    run = [];
  }
  return runs;
}
/** marked's default table in a wrapper, so a wide table scrolls within it instead of scrolling the page. */
function defaultTable(token) {
  let header = "";
  for (const cell of token.header) header += `<th${cell.align ? ` style="text-align:${cell.align}"` : ""}>${this.parser.parseInline(cell.tokens)}</th>`;
  let body = "";
  for (const row of token.rows) body += `<tr>${row.map((cell) => `<td${cell.align ? ` style="text-align:${cell.align}"` : ""}>${this.parser.parseInline(cell.tokens)}</td>`).join("")}</tr>\n`;
  return `<table>\n<thead><tr>${header}</tr></thead>\n<tbody>${body}</tbody></table>`;
}
/** The fenced code blocks in a Markdown text, in order: [{ info, lang, flags, code, line }]. */
export function fencesOf(markdown) {
  const out = [];
  let open = null;
  markdown.split("\n").forEach((text, index) => {
    const fence = /^(\s*)(`{3,}|~{3,})\s*(.*)$/.exec(text);
    if (open) {
      if (fence && fence[2][0] === open.mark[0] && fence[2].length >= open.mark.length && fence[3] === "") {
        const [lang = "", ...flags] = open.info.split(/\s+/);
        out.push({ info: open.info, lang, flags, code: open.body.join("\n"), line: open.line });
        open = null;
      } else open.body.push(open.indent && text.startsWith(open.indent) ? text.slice(open.indent.length) : text);
      return;
    }
    if (fence) open = { mark: fence[2], info: fence[3].trim(), body: [], line: index + 1, indent: fence[1] };
  });
  return out;
}
