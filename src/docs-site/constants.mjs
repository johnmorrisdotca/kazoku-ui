// The names and lists that more than one part of the docs site uses. Part of docs-site (see index.mjs).
export const OWNER = "johnmorrisdotca";
/** The kinds of guide, in the order the contents list them (Diátaxis, with troubleshooting and upgrading of their own). `learn` teaches the subject itself and is optional. */
export const GUIDE_SECTIONS = ["tutorial", "how-to", "explanation", "learn", "troubleshooting", "upgrading"];
export const LANGS = ["en", "ja"];
export const CODE_LANGUAGES = new Set(["ts", "tsx", "js", "jsx", "mjs", "html", "sh", "json", "css", "vue", "svelte", "yaml", "diff", "text", "md"]);
export const RUNNABLE = new Set(["ts", "js", "mjs"]);
