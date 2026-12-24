// The guides and their front matter. Part of docs-site (see index.mjs).
import { existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

import { GUIDE_SECTIONS, LANGS } from "./constants.mjs";
import { read, toPosix } from "./text.mjs";

const YAML_ESCAPES = { "0": "\0", a: "\x07", b: "\b", t: "\t", "\t": "\t", n: "\n", v: "\v", f: "\f", r: "\r", e: "\x1b", " ": " ", '"': '"', "/": "/", "\\": "\\", N: "\x85", _: "\xa0", L: " ", P: " " };
/** Parses one front matter value as YAML would: returns its text, or a sentence describing the problem. */
const yamlValue = (key, raw) => {
  const value = raw.replace(/\s+$/, "");
  if (value === "") return { text: "" };
  const first = value[0];
  if (first === '"') {
    const match = /^"((?:[^"\\]|\\.)*)"(?:\s+#.*)?$/.exec(value);
    if (!match) return { problem: `${key} starts with a double quote and does not end with one (or has text after the closing quote): close the quote, and write \\" for a quote inside it.` };
    const bad = /\\(?![0abt\tnvfre "/\\N_LPxuU])/.exec(match[1]);
    if (bad) return { problem: `${key} has \\${match[1][bad.index + 1] ?? ""} in double quotes, which YAML does not know: write \\\\ for one backslash.` };
    return { text: match[1].replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|.)/gs, (_, code) => (code.length > 1 ? String.fromCodePoint(parseInt(code.slice(1), 16)) : YAML_ESCAPES[code] ?? code)) };
  }
  if (first === "'") {
    const match = /^'((?:[^']|'')*)'(?:\s+#.*)?$/.exec(value);
    if (!match) return { problem: `${key} starts with a single quote and does not end with one (or has text after the closing quote): close the quote, and write '' for a quote inside it.` };
    return { text: match[1].replace(/''/g, "'") };
  }
  if (/^[[\]{}&*!|>%@`]/.test(first) || /^[-?:](\s|$)/.test(value)) return { problem: `${key} starts with ${first}, which YAML reads as syntax, not text: put the whole value in "double quotes".` };
  if (/\t/.test(value)) return { problem: `${key} has a tab in it: use a space, or put the value in "double quotes".` };
  if (/:(\s|$)/.test(value)) return { problem: `${key} has a colon followed by a space (or ends in a colon) and is not in quotes, so YAML reads it as another key (GitHub shows "Error in user YAML"): put the whole value in "double quotes".` };
  if (/\s#/.test(value)) return { problem: `${key} has " #" in it and is not in quotes, so YAML reads the rest as a comment and drops it: put the whole value in "double quotes".` };
  return { text: value };
};
/**
 * Parses a guide's front matter strictly, as YAML would: one `key: value` per line, quotes around a value that contains a colon and a space or " #", or that
 * starts with a YAML syntax character, no tabs, no indented continuation lines, no duplicate keys. Returns { data, body, problems }, where `data` is null with
 * there is no front matter, and each problem is { line, text } (the line number starts at 1).
 */
export const parseFrontMatter = (text) => {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!match) return { data: null, body: text, problems: [] };
  const data = {};
  const problems = [];
  for (const [index, rawLine] of match[1].split("\n").entries()) {
    const line = index + 2;
    const text = rawLine.replace(/\r$/, "");
    if (text.trim() === "" || text[0] === "#") continue;
    if (/^ *\t/.test(text)) { problems.push({ line, text: "is indented with a tab, which YAML does not allow: front matter is one `key: value` to a line, from the left edge." }); continue; }
    if (text[0] === " ") { problems.push({ line, text: "is indented, so YAML reads it as part of the line above or as a mistake: front matter is one `key: value` to a line, from the left edge; keep the whole value on the key's line, in \"double quotes\"." }); continue; }
    const pair = /^([A-Za-z][\w-]*):( +|$)(.*)$/.exec(text);
    if (!pair) { problems.push({ line, text: "is not `key: value` (a key, a colon, a space, the value): YAML does not read it as a pair." }); continue; }
    const [, key, , raw] = pair;
    if (Object.hasOwn(data, key)) { problems.push({ line, text: `has the key ${key} a second time.` }); continue; }
    const read = yamlValue(key, raw);
    if (read.problem !== undefined) { problems.push({ line, text: read.problem }); data[key] = raw.trim(); continue; }
    data[key] = read.text;
  }
  return { data, body: text.slice(match[0].length), problems };
};
/** Every guide: [{ slug, lang, file, title, section, order, description, body, frontMatter, frontMatterProblems }]. */
export function guidesOf(site) {
  const guides = [];
  for (const lang of LANGS) {
    const folder = join(site.repositoryRoot, "docs", "guides", ...(lang === "en" ? [] : [lang]));
    if (!existsSync(folder)) continue;
    for (const file of readdirSync(folder).filter((name) => name.endsWith(".md")).sort()) {
      const { data, body, problems } = parseFrontMatter(read(join(folder, file)));
      guides.push({ slug: file.replace(/\.md$/, ""), lang, file: toPosix(relative(site.repositoryRoot, join(folder, file))), title: data?.title ?? "", section: data?.section ?? "", order: Number(data?.order ?? 99), description: data?.description ?? "", body, frontMatter: data !== null, frontMatterProblems: problems });
    }
  }
  const rank = (guide) => [GUIDE_SECTIONS.indexOf(guide.section), guide.order, guide.slug];
  return guides.sort((a, b) => { const [x, y] = [rank(a), rank(b)]; return x[0] - y[0] || x[1] - y[1] || x[2].localeCompare(y[2]); });
}
