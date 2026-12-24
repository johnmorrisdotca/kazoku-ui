/** Where family.css is, as a file URL: the file that `@johnmorrisdotca/kazoku-ui/family.css` resolves to. */
export const FAMILY_CSS_URL: URL;
/**
 * The absolute path of kazoku-ui's family.css.
 * @returns A file path.
 */
export function familyCssPath(): string;
/**
 * Copy family.css into a folder, for the site build to publish beside its pages. The folder is created if it does not exist.
 * @param folder The folder to copy into, usually `site`.
 * @returns The path of the copy.
 */
export function copyFamilyCss(folder?: string): string;
/** The parts of the family header that `buildFamilyParts` bundles. */
export const FAMILY_PARTS: readonly string[];
/**
 * Bundle the header's parts (the language picker, the theme switch, the Menu and the page frame) into one small module, `kazoku-parts.js`, for every page of a site to load.
 * Needs `esbuild`, which the package has as a devDependency.
 * @param folder The folder to write into, usually `site`.
 * @param resolveDir The folder to resolve node_modules from; the current folder by default.
 * @returns The path of the file.
 */
export function buildFamilyParts(folder?: string, resolveDir?: string): Promise<string>;
