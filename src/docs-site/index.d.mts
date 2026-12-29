/** One problem in a guide's front matter: the line number (starting at 1) and a description. */
export interface FrontMatterProblem {
  line: number;
  text: string;
}
/** A guide's front matter, parsed as YAML would parse it. */
export interface FrontMatter {
  /** The `key: value` pairs, or `null` when the guide has no front matter. */
  data: Record<string, string> | null;
  /** The guide's text after the front matter. */
  body: string;
  /** Problems with the front matter; empty if there are none. */
  problems: FrontMatterProblem[];
}
/** The site's information about a package: its name, kana, entry point titles and URLs. */
export interface DocsPackage {
  root: string;
  repositoryRoot: string;
  pkg: Record<string, unknown> & { name: string; version: string };
  id: string;
  name: string;
  kana: string;
  inFamily: boolean;
  job: string | null;
  headline: string;
  repoUrl: string;
  siteUrl: string;
  docsUrl: string;
  [key: string]: unknown;
}
/** A fenced block of a Markdown text. */
export interface Fence {
  info: string;
  lang: string;
  flags: string[];
  code: string;
  line: number;
}
/** The data the pages are built from, and the links between them. */
export type DocsModel = Record<string, unknown>;

/** The day the documentation site generator was last changed. */
export const DOCS_SITE_VERSION: string;
/** The kinds of guide, in the order the contents list them. */
export const GUIDE_SECTIONS: readonly string[];
/** The docs' built-in text, in both languages. */
export const DOCS_WORDS: Readonly<{ en: Record<string, string>; ja: Record<string, string> }>;
/** The stylesheet of the documentation pages, applied on top of family.css. */
export const DOCS_CSS: string;

/**
 * Escape text for HTML.
 * @param text The text.
 * @returns The text with `&`, `<`, `>` and `"` escaped.
 */
export function escapeHtml(text: unknown): string;
/**
 * A heading's id, generated as GitHub does: lower case, punctuation dropped, spaces as hyphens.
 * @param text The heading's text.
 * @returns The id.
 */
export function slugOf(text: string): string;
/** The words a "Did you mean" suggestion may name, from a site's titles, headings and names. */
export function suggestionWords(texts: readonly string[], lang: string): string[];
/**
 * Reads the site's information about the package in `root`.
 * @param root The package's folder.
 * @returns Its name, URLs and settings from package.json and docs/site.json.
 */
export function packageOf(root: string): DocsPackage;
/**
 * The reference: every entry point and every export, each export once.
 * @param site The package, from `packageOf`.
 * @returns The entries and the items.
 */
export function referenceOf(site: DocsPackage): { entries: unknown[]; items: unknown[]; unread: unknown[] };
/**
 * Parses a guide's front matter strictly, as YAML would.
 * @param text The guide's whole text.
 * @returns The data, the body and the problems.
 */
export function parseFrontMatter(text: string): FrontMatter;
/**
 * Every guide of the package, in both languages.
 * @param site The package, from `packageOf`.
 * @returns The guides with their front matter and body.
 */
export function guidesOf(site: DocsPackage): unknown[];
/**
 * A small highlighter for the languages the examples are in.
 * @param code The code.
 * @param lang Its language.
 * @returns HTML.
 */
export function highlight(code: string, lang: string): string;
/**
 * Markdown as HTML, with its links resolved and its tabs made.
 * @param markdown The text.
 * @param options How to resolve links and code names, and where headings start.
 * @returns HTML.
 */
export function renderMarkdown(markdown: string, options?: Record<string, unknown>): string;
/**
 * The fenced code blocks in a Markdown text, in order.
 * @param markdown The text.
 * @returns The blocks.
 */
export function fencesOf(markdown: string): Fence[];
/**
 * The data the pages are built from, and the links between them.
 * @param root The package's folder.
 * @returns The model.
 */
export function modelOf(root: string): DocsModel;
/**
 * Lists every problem in a package's docs, as sentences that name the file and the fix.
 * @param root The package's folder.
 * @param model The model, if the caller already has it.
 * @returns The problems; empty when nothing is wrong.
 */
export function docsProblems(root: string, model?: DocsModel): string[];
/**
 * Run the examples in the guides and doc comments.
 * @param model The model.
 * @param options Where to log.
 * @returns Each block's output by block key. Rejects with a list of the blocks that failed.
 */
export function runExamples(model: DocsModel, options?: { log?: (line: string) => void }): Promise<Map<string, string>>;
/**
 * Bundle and minify each entry point with code splitting, as a user's bundler would, and gzip it. `minified` and `gzip` cover the entry file and the shared files it imports at once; code loaded on demand (`import()`) is counted in `chunks`.
 * @param root The package's folder.
 * @returns The sizes by entry point.
 */
export function measureBundles(root: string): Promise<{ measured: string; entries: Record<string, { minified: number; gzip: number; chunks?: { count: number; minified: number; gzip: number; largestGzip: number } }> }>;
/**
 * The README badge for the package's whole size.
 * @param site The package, from `packageOf`.
 * @param gzip The gzipped size in bytes.
 * @returns Markdown for the badge.
 */
export function sizeBadge(site: DocsPackage, gzip: number): string;
/**
 * The sidebar entries for the current page.
 * @param entries The entry points.
 * @param currentPath The page's path.
 * @returns The entries to show.
 */
export function navigationEntries(entries: unknown[], currentPath: string): unknown[];
/**
 * An entry's sidebar name: a short clause is kept, and a long sentence is replaced by a name made from the path.
 * @param title The full title.
 * @param key The entry's key.
 * @returns The short label.
 */
export function shortLabel(title: string, key?: string): string;
/**
 * A valid TypeScript import line for a public export.
 * @param item The export, from the reference.
 * @returns The import line.
 */
export function importLineOf(item: unknown): string;
/**
 * Make the site's docs under `out`. Throws on any problem, any failed example, or a search index that could not be built.
 * @param options The package's folder, where to write, a logger, and whether to build the search index.
 * @returns The pages and the model.
 */
export function buildDocsSite(options?: { root?: string; out?: string; log?: (line: string) => void; search?: boolean }): Promise<{ pages: unknown[]; model: DocsModel }>;
/**
 * Run one command of `kazoku-docs-site`: `build`, `check`, or `size` (with `--write`).
 * @param argv The arguments after the command name.
 * @param root The package's folder.
 * @returns Nothing. Throws, with the reason, on a problem or an unknown command.
 */
export function runDocsSite(argv?: string[], root?: string): Promise<void>;
/**
 * Write `sitemap.xml` for the built site in `out`, and add a canonical link to each listed page that has none.
 * @param options The built site's folder and its public address, ending in `/`.
 * @returns How many addresses the map lists, and its size in bytes.
 */
export function writeSitemap(options: { out: string; siteUrl: string }): { addresses: number; bytes: number };
/**
 * Lists what is wrong with the site map of a built site.
 * @param options The built site's folder and its public address, ending in `/`.
 * @returns The problems, each saying what to do; empty when nothing is wrong.
 */
export function sitemapProblems(options: { out: string; siteUrl: string }): string[];
