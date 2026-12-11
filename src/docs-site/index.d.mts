/** One problem in a guide's front matter: the line of the file (1 for the first) and what is wrong. */
export interface FrontMatterProblem {
  line: number;
  text: string;
}
/** A guide's front matter read as YAML reads it. */
export interface FrontMatter {
  /** The `key: value` pairs, or `null` when the guide has no front matter. */
  data: Record<string, string> | null;
  /** The guide's text after the front matter. */
  body: string;
  /** What is wrong with the front matter; empty when nothing is. */
  problems: FrontMatterProblem[];
}
/** What the site knows about a package: its name, its kana, its entry points' titles, its addresses. */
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
/** Everything the pages are made of, and the links between them. */
export type DocsModel = Record<string, unknown>;

/** The day the documentation site generator was last changed. */
export const DOCS_SITE_VERSION: string;
/** The kinds of guide, in the order the contents list them. */
export const GUIDE_SECTIONS: readonly string[];
/** The words the docs say themselves, in both languages. */
export const DOCS_WORDS: Readonly<{ en: Record<string, string>; ja: Record<string, string> }>;
/** The stylesheet of the documentation pages, laid over family.css. */
export const DOCS_CSS: string;

/**
 * Escape text for HTML.
 * @param text The text.
 * @returns The text with `&`, `<`, `>` and `"` escaped.
 */
export function escapeHtml(text: unknown): string;
/**
 * A heading's id, the way GitHub makes them: lower case, punctuation dropped, spaces as hyphens.
 * @param text The heading's text.
 * @returns The id.
 */
export function slugOf(text: string): string;
/**
 * What the site knows about the package in `root`.
 * @param root The package's folder.
 * @returns Its name, addresses and settings from package.json and docs/site.json.
 */
export function packageOf(root: string): DocsPackage;
/**
 * The reference: every entry point and every export, each export once.
 * @param site The package, from `packageOf`.
 * @returns The entries and the items.
 */
export function referenceOf(site: DocsPackage): { entries: unknown[]; items: unknown[]; unread: unknown[] };
/**
 * A guide's front matter read the way YAML reads it, and strictly.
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
 * The fenced blocks of a Markdown text, in order.
 * @param markdown The text.
 * @returns The blocks.
 */
export function fencesOf(markdown: string): Fence[];
/**
 * Everything the pages are made of, and the links between them.
 * @param root The package's folder.
 * @returns The model.
 */
export function modelOf(root: string): DocsModel;
/**
 * Everything wrong with a package's docs, as sentences naming the file and what to do.
 * @param root The package's folder.
 * @param model The model, when the caller has it already.
 * @returns The problems; empty when nothing is wrong.
 */
export function docsProblems(root: string, model?: DocsModel): string[];
/**
 * Run the examples in the guides and doc comments.
 * @param model The model.
 * @param options Where to log.
 * @returns What each block printed, by block key; rejects naming every block that failed.
 */
export function runExamples(model: DocsModel, options?: { log?: (line: string) => void }): Promise<Map<string, string>>;
/**
 * Bundle and minify each entry point as a reader's bundler would, with splitting, and gzip it: `minified` and `gzip` are the entry file alone, and what it loads on demand (`import()`) is counted in `chunks`.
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
 * The sidebar's entries for the page being read.
 * @param entries The entry points.
 * @param currentPath The page's path.
 * @returns The entries to show.
 */
export function navigationEntries(entries: unknown[], currentPath: string): unknown[];
/**
 * The sidebar name of an entry: a short clause kept, a long sentence shortened to its path name.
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
 * @param argv The words after the command's name.
 * @param root The package's folder.
 * @returns Nothing; throws with the reason on a problem or an unknown command.
 */
export function runDocsSite(argv?: string[], root?: string): Promise<void>;
