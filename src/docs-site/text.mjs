// Small helpers for text and paths. Part of docs-site (see index.mjs).
import { readFileSync } from "node:fs";
import { posix } from "node:path";

export const escapeHtml = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (all, key) => (key in values ? String(values[key]) : all));
export const read = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
export const toPosix = (path) => path.split("\\").join("/");
/** The address of `to` from the page at `from`, both relative to the docs folder. */
export const hrefFrom = (from, to) => {
  const [path, hash] = to.split("#");
  const target = path === "" ? posix.basename(from) : posix.relative(posix.dirname(from), path) || posix.basename(path);
  return `${target}${hash ? `#${hash}` : ""}`;
};
/** A heading's id, the way GitHub makes them: lower case, punctuation dropped, each space a hyphen. Japanese is kept, so `English / 日本語` is `english--日本語`. */
export const slugOf = (text) => text.toLowerCase().trim().replace(/<[^>]*>/g, "").replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
export const firstSentence = (text) => {
  const paragraph = String(text).trim().split(/\n\s*\n/)[0].replace(/\s+/g, " ");
  const match = /^(.+?[.?!])(\s|$)/.exec(paragraph);
  return (match ? match[1] : paragraph).trim();
};
export const sizeText = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;
