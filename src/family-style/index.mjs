// family-style: the family's one stylesheet (family.css) and the two build-time helpers that put it beside a site's pages.
// Node only: a page links the file (<link rel="stylesheet" href="family.css" />); nothing here runs in a browser.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { URL, fileURLToPath } from "node:url";

/** Where family.css is, as a file URL: the file that `@johnmorrisdotca/kazoku-ui/family.css` resolves to. */
export const FAMILY_CSS_URL = existsSync(new URL("./family.css", import.meta.url)) ? new URL("./family.css", import.meta.url) : new URL("../family.css", import.meta.url);

/**
 * The absolute path of kazoku-ui's family.css.
 * @returns {string} A file path.
 */
export const familyCssPath = () => fileURLToPath(FAMILY_CSS_URL);

/**
 * Copy family.css into a folder, for the site build to publish beside its pages. The folder is created if it does not exist.
 * @param {string} folder The folder to copy into, usually `site`.
 * @returns {string} The path of the copy.
 */
export function copyFamilyCss(folder = "site") {
  const target = join(folder, "family.css");
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(familyCssPath(), target);
  return target;
}

/** The modules the family header's parts need on every page, imported by the one file `buildFamilyParts` makes. */
export const FAMILY_PARTS = ["language-picker", "theme-switch", "menu", "page-frame"];

/**
 * Bundle the header's parts (the language picker, the theme switch, the Menu and the page frame) into one small module, `kazoku-parts.js`, for every page of a site to load.
 * Needs `esbuild`, which the package has as a devDependency.
 * @param {string} folder The folder to write into, usually `site`.
 * @param {string} resolveDir The folder to resolve node_modules from; the current folder by default.
 * @returns {Promise<string>} The path of the file.
 */
export async function buildFamilyParts(folder = "site", resolveDir = process.cwd()) {
  const { build } = await import("esbuild");
  const outfile = join(folder, "kazoku-parts.js");
  const contents = FAMILY_PARTS.map((part) => `import "@johnmorrisdotca/kazoku-ui/${part}/define";\n`).join("");
  await build({ stdin: { contents, resolveDir }, outfile, bundle: true, format: "esm", minify: true, logLevel: "silent" });
  return outfile;
}
