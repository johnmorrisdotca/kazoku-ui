// wording: finds words that the family's writing style guide says to replace, in a package's user-facing English. The list is words.json, beside this file.
//
//   kazoku-wording            print each word with its file, its line and what to write instead
//
// It reads README.md, docs/guides/*.md, docs/API.md, the unreleased part of CHANGELOG.md, the description in package.json and the
// strings of the demo. It skips code, links to other sites, quotations, sections on credits or references, and the family list.
//
// Settings are in package.json, and all are optional:
//
//   "family": {
//     "wording": {
//       "allow": { "race": "Players race to empty their hand." },     a word that is correct here, with the reason
//       "pages": ["docs/RULES.md"],                                   more pages to read
//       "error": true                                                 exit 1 when a word is found; without it, a word is a warning
//     }
//   }
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

/** The list: `find` holds the forms of a word, `write` the replacement, and `unless` the phrases in which the word is correct. */
export const WORDING = JSON.parse(readFileSync(new URL("./words.json", import.meta.url), "utf8"));

// Everything that is not checked is replaced by spaces, so positions and line numbers are unchanged.
const blank = (text) => text.replace(/[^\n]/g, " ");
const keepOnly = (whole, part) => {
  const at = whole.indexOf(part);
  return part === "" || at < 0 ? blank(whole) : blank(whole.slice(0, at)) + part + blank(whole.slice(at + part.length));
};

const SHOWN_ATTRIBUTE = /(\s(?:alt|title|aria-label|placeholder|label|content|data-(?:help|tip)-en)=)("[^"]*"|'[^']*')/g;
const withoutTags = (text) =>
  text.replace(/<!--[\s\S]*?-->/g, blank).replace(/<(pre|code|kbd|script|style|blockquote|q|cite)\b[\s\S]*?<\/\1>/gi, blank).replace(/<\/?[a-z][^<>]*>/gi, (tag) => {
    let shown = blank(tag);
    for (const one of tag.matchAll(SHOWN_ATTRIBUTE)) {
      const start = one.index + one[1].length + 1;
      shown = shown.slice(0, start) + one[2].slice(1, -1) + shown.slice(start + one[2].length - 2);
    }
    return shown;
  });
const withoutQuotations = (text) => text.replace(/“(?:(?!\n[ \t]*\n)[^”]){1,600}”|"(?:(?!\n[ \t]*\n)[^"]){1,600}"/g, blank);

const CREDITS = /^(?:(?:data|sources|thanks|licen[cs]es?|notices?) and )?(?:credits|acknowledge?ments|attributions?|references)\b/i;

/** The English of a Markdown page, with everything that is not checked replaced by spaces. */
export function proseOfMarkdown(markdown) {
  let title = "";
  let text = markdown.replace(/^---\n[\s\S]*?\n---(?=\n)/, (matter) =>
    matter.replace(/^.*$/gm, (line) => {
      const field = /^(title|description):[ \t]*(["']?)(.*)\2[ \t]*$/.exec(line);
      if (field === null) return blank(line);
      if (field[1] === "title") title = field[3];
      return keepOnly(line, field[3]);
    }),
  );
  if (CREDITS.test(title)) return blank(markdown);
  text = text
    .replace(/<!-- family:start[\s\S]*?family:end -->/g, blank)
    .replace(/^[ \t>]*(`{3,}|~{3,})[^\n]*\n(?:[\s\S]*?\n)?[ \t>]*\1[`~]*[ \t]*$/gm, blank)
    .replace(/(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)/g, blank);
  text = withoutTags(text)
    .replace(/^ {0,3}>.*$/gm, blank)
    .replace(/^ {0,3}\[[^\]\n]+\]:.*$/gm, blank)
    .replace(/!\[([^\]]*)\]\([^()\s]*(?:\([^()]*\)[^()\s]*)*(?:\s+"[^"]*")?\)/g, keepOnly)
    .replace(/\[([^\]]*)\]\(([^()\s]*(?:\([^()]*\)[^()\s]*)*)(?:\s+"[^"]*")?\)/g, (link, words, target) => (/^[a-z]+:/i.test(target) ? blank(link) : keepOnly(link, words)))
    .replace(/https?:\/\/[^\s)]+/g, blank);
  text = withoutQuotations(text);
  const headings = [...text.matchAll(/^(#{1,6})[ \t]+(.*)$/gm)];
  headings.forEach((heading, index) => {
    if (!CREDITS.test(heading[2])) return;
    const end = headings.slice(index + 1).find((next) => next[1].length <= heading[1].length)?.index ?? text.length;
    text = text.slice(0, heading.index) + blank(text.slice(heading.index, end)) + text.slice(end);
  });
  return text;
}

const SCRIPT_TOKEN = /\/\*[\s\S]*?\*\/|(?<![:\\])\/\/[^\n]*|(?<=[=(,:[!&|?;]\s*)\/(?![*/])(?:[^\\/[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\[\s\S])*`/g;

/** The English strings of a script: each with two words or more, or one word with a capital. Comments, code and styles are replaced by spaces. */
export function proseOfScript(script) {
  let text = "";
  let end = 0;
  for (const token of script.matchAll(SCRIPT_TOKEN)) {
    text += blank(script.slice(end, token.index));
    end = token.index + token[0].length;
    const inside = withoutTags(token[0].slice(1, -1).replace(/\$\{[^{}]*\}/g, blank));
    const english = /^["'`]/.test(token[0]) && (/[a-z]{2} +[a-z]{2}/i.test(inside) || /^[A-Z][a-z]+$/.test(inside)) && !/[{}]|=>|;\S/.test(inside) && !script.startsWith(".split(", end);
    text += english ? ` ${withoutQuotations(inside)} ` : blank(token[0]);
  }
  return text + blank(script.slice(end));
}

/** The English of an HTML page: its text, the attributes that users see or hear, and the strings of its scripts. */
export function proseOfHtml(html) {
  let text = withoutQuotations(withoutTags(html));
  for (const script of html.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi)) {
    const start = script.index + script[1].length;
    text = text.slice(0, start) + proseOfScript(script[2]) + text.slice(start + script[2].length);
  }
  return text;
}

const phrase = (words) => new RegExp(`(?<![\\w@#$./-])(?:${words.map((one) => one.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ +/g, "\\s+")).join("|")})(?![\\w-]|\\.\\w)`, "gi");

/**
 * The listed words in `text`, which one of the `proseOf…` functions made: `[{ line, word, write }]` in the order of the text.
 * @param {string} text
 * @param {{ list?: typeof WORDING, allowed?: readonly string[] }} [options] `allowed` holds words the package allows, in any of their forms.
 */
export function wordsIn(text, { list = WORDING, allowed = [] } = {}) {
  const found = [];
  for (const entry of list) {
    if (entry.find.some((word) => allowed.includes(word))) continue;
    const rest = entry.unless === undefined ? text : text.replace(phrase(entry.unless), blank);
    for (const match of rest.matchAll(phrase(entry.find))) found.push({ at: match.index, word: match[0].replace(/\s+/g, " "), write: entry.write });
  }
  return found.sort((a, b) => a.at - b.at).map(({ at, word, write }) => ({ line: text.slice(0, at).split("\n").length, word, write }));
}

const filesIn = (folder, name, recursive = false) =>
  !existsSync(folder)
    ? []
    : readdirSync(folder, { recursive, withFileTypes: true })
        .filter((one) => one.isFile() && name.test(one.name) && !/node_modules|vendor/.test(one.parentPath))
        .map((one) => join(one.parentPath, one.name))
        .sort();

/** The files the check reads in a package: `[{ file, text }]`, with everything that is not checked replaced by spaces. `more` holds Markdown pages to add. */
export function proseOf(root = ".", more = []) {
  const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const pages = [];
  const add = (file, prose) => pages.push({ file: relative(root, file).replace(/\\/g, "/"), text: prose(read(file)) });
  const markdown = [join(root, "README.md"), ...filesIn(join(root, "docs"), /^api\b.*\.md$/i), ...filesIn(join(root, "docs", "guides"), /(?<!\.ja)\.md$/), ...more.map((page) => join(root, page))];
  for (const file of new Set(markdown)) if (existsSync(file)) add(file, proseOfMarkdown);
  const changelog = join(root, "CHANGELOG.md");
  if (existsSync(changelog)) add(changelog, (text) => {
    const prose = proseOfMarkdown(text);
    return keepOnly(prose, /^## \[?Unreleased\b[\s\S]*?(?=^## |(?![\s\S]))/im.exec(prose)?.[0] ?? "");
  });
  add(join(root, "package.json"), (text) => keepOnly(text, /"description":\s*"((?:[^"\\]|\\.)*)"/.exec(text)?.[1] ?? ""));
  for (const file of filesIn(join(root, "demo"), /^(?!.*\.(min|test|d)\.).*\.(html|[cm]?[jt]sx?)$/, true)) add(file, file.endsWith(".html") ? proseOfHtml : proseOfScript);
  return pages;
}

/**
 * Checks one package. Returns the words found and any mistakes in its settings.
 * @param {string} root
 */
export function wordingOf(root = ".") {
  const { allow = {}, pages = [], error = false } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).family?.wording ?? {};
  const known = WORDING.flatMap((entry) => entry.find);
  const mistakes = Object.entries(allow).flatMap(([word, reason]) => {
    if (!known.includes(word)) return [`package.json allows "${word}", which is not on the list`];
    return typeof reason === "string" && reason.trim().length >= 12 ? [] : [`package.json allows "${word}" without a reason: say why the word is right here`];
  });
  for (const page of pages) if (!existsSync(join(root, page))) mistakes.push(`package.json names the page ${page}, which does not exist`);
  const found = proseOf(root, pages).flatMap(({ file, text }) => wordsIn(text, { allowed: Object.keys(allow) }).map((one) => ({ file, ...one })));
  return { found, mistakes, error: error === true };
}
