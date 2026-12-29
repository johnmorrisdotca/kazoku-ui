/** One package of the family. */
export interface FamilyMember {
  /** The package's id, which is its repository name and the end of its npm name. */
  id: string;
  /** The name shown in the footer. */
  name: string;
  /** The name in Japanese. */
  kana: string;
  /** The Japanese name in two lines, for the footer, when it is too long for one. */
  mark?: readonly string[];
  /** For a package that is not under MIT: the licence's name and the file that holds it. */
  licence?: { name: string; file: string };
  /** The repository's address, when it is not the family's usual one. */
  repo?: string;
  /** The demo site's address, when it is not the family's usual one. */
  site?: string;
}
/** A name in English and Japanese. */
export interface FamilyName {
  en: string;
  ja: string;
}
/** One kind of package. Its sites share the same tabs. */
export interface FamilyGroup extends FamilyName {
  id: string;
  /** The name of the tab that lists the rest of the kind. */
  more: FamilyName;
  /** The packages, in alphabetical order. */
  members: string[];
  /** The parts that divide the "more" tab of a large kind. */
  sections?: (FamilyName & { members: string[] })[];
}
/** A view of the site's own, shown as a tab before "more". */
export interface FamilyOwnTab extends FamilyName {
  id: string;
}
/** One link of the header: a page tab, or, with `group: "resources"`, a link in the Resources menu. */
export interface HeaderLink {
  /** Where it goes. */
  href: string;
  /** The key of its label in the page's words. */
  say: string;
  /** `"resources"` puts the link in the Resources menu. */
  group?: string;
  /** Other files on which this link is marked as the current page. */
  also?: readonly string[];
}
/** One row of the Menu's settings that the package adds. */
export interface HeaderSetting {
  /** The key in the page's words that labels the row. */
  say: string;
  /** The control's HTML; the page wires it. */
  html: string;
}
/** The words one language gives the template. */
export type FamilyWordTable = Record<string, string>;

/** The day the template was last changed. */
export const FAMILY_TEMPLATE_VERSION: string;
/** The packages, one row each, in the order of FAMILY_GROUPS. */
export const FAMILY: FamilyMember[];
/** The kinds of package. Each package is in one. */
export const FAMILY_GROUPS: FamilyGroup[];
/**
 * The groups with the package's own first, then the rest in the default order.
 * @param id A package's id. Any other value gets the default order.
 * @returns A new list of the groups.
 */
export function familyGroupsFor(id: string): FamilyGroup[];
/** The ids of packages that are not on npm yet. */
export const FAMILY_NOT_ON_NPM: string[];
/** The ids of members that are applications, run from npm with `npx`: in place of the install line, the "use" tab says that they run on the user's own computer and has the `npx` line. */
export const FAMILY_APPS: string[];
/** Packages under the scope that have no demo site and so are not in FAMILY, such as the shared library. */
export const FAMILY_NOT_SITES: string[];
/** The ids in `published` that FAMILY does not list and FAMILY_NOT_SITES does not list. */
export function familyMissing(published: string[]): string[];
/** One short sentence for each package, shown large under its name. */
export const FAMILY_SLOGAN: Record<string, string>;
/** FAMILY_SLOGAN in Japanese. */
export const FAMILY_SLOGAN_JA: Record<string, string>;
/** The tabs of each kind's sites, in order, by group id. */
export const FAMILY_TABS: Record<string, string[]>;
/** The tabs a site may leave out. */
export const FAMILY_TABS_OPTIONAL: string[];
/** The tab names. The name of "more" is its group's `more`. */
export const FAMILY_TAB_NAMES: Record<string, FamilyName>;
/** One English line on each package. */
export const FAMILY_PITCH: Record<string, string>;
/** One Japanese line on each package. */
export const FAMILY_PITCH_JA: Record<string, string>;
/** The table cloth colours offered by the header's patches. */
export const FAMILY_CLOTHS: Record<string, { felt: string; deep: string; ink: string }>;
/** The built-in text of the shared header and footer, in both languages. */
export const FAMILY_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };
/** The source of the classic script that provides the shared text in both languages, the tabs, the Copy buttons, the Help switch, the cloth choice and `familyLanguage`. */
export const FAMILY_SCRIPT: string;
/** The words of the family embed builder, in both languages. */
export const FAMILY_EMBED_BUILDER_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };

/**
 * The repository address of a package.
 * @param id A package of the family.
 * @returns The address.
 */
export function familyRepo(id: string): string;
/**
 * The demo site's address of a package.
 * @param id A package of the family.
 * @returns The address.
 */
export function familySite(id: string): string;
/**
 * The lines of `<head>` every site shares: charset, viewport, title, description, theme colour, Open Graph.
 * @param options The package and the page's own words.
 * @returns The lines of HTML.
 */
export function familyHead(options: { id: string; title: string; description: string; ogTitle?: string; ogDescription?: string }): string;
/**
 * The header: the name, the pitch, the page links, and the Menu that holds the settings (language, cloth, the package's own rows, theme, Help, GitHub, npm).
 * @param options The package, the page links, the file being built, and the package's own settings rows.
 * @returns The header's HTML.
 */
export function familyHeader(options: { id: string; links?: readonly HeaderLink[]; current?: string; settings?: readonly HeaderSetting[] }): string;
/**
 * The line shown only in Japanese: saying that the Japanese has not yet been reviewed by a native speaker.
 * @param options The package.
 * @returns The HTML.
 */
export function familyUnreviewed(options: { id: string }): string;
/**
 * The footer: the package's name and note, its credits, every package by kind with this one marked, and the licence.
 * @param options The package, its credit line in English and Japanese, the page that lists its data and credits, and the folder of the card pictures. A footer needs `credits` or `creditsHref`.
 * @returns The footer's HTML.
 */
export function familyFooter(options: { id: string; credits?: string; creditsJa?: string; creditsHref?: string; cards?: string }): string;
/**
 * The page's tabs and their content, in the order of the package's kind. A tab of the kind without content is an error, except those in `FAMILY_TABS_OPTIONAL`.
 * @param options The package, the HTML of each tab by its id ("more" is written if absent), the site's own views, the folder of the card pictures, and `paths` for tabs with a page of their own.
 * @returns The HTML of the tabs. Each has its own address: `#how`, or `how/` with `paths`.
 */
export function familyTabs(options: { id: string; panels: Readonly<Record<string, string>>; own?: readonly FamilyOwnTab[]; cards?: string; paths?: boolean }): string;
/**
 * The page with its tabs written in: each tab's content is in the page's source between `<!--family:tabs-->` and `<!--/family:tabs-->`, after a `<!--tab:play-->` line.
 * @param html The page's source.
 * @param options The package, the site's own views, the folder of the card pictures, and the addresses of its guides and API reference. `docs: null` is for a site without guides. `paths` gives each tab a page of its own, which `familyTabPages` writes, and the page a `<base>`.
 * @returns The page's HTML.
 */
export function withFamilyTabs(html: string, options: { id: string; own?: readonly FamilyOwnTab[]; cards?: string; docs?: string | null; api?: string; paths?: boolean }): string;
/**
 * The pages of a site whose tabs have paths, from its finished front page: one for each tab but the first, opened on that tab, with its own title.
 * @param html The front page, written by `withFamilyTabs` with `paths`.
 * @returns Each page's tab, its folder in the built site (`how/`) and its HTML, to write there as `index.html`.
 * @example
 * for (const { path, html } of familyTabPages(page)) {
 *   mkdirSync(`site/${path}`, { recursive: true });
 *   writeFileSync(`site/${path}index.html`, html);
 * }
 */
export function familyTabPages(html: string): { tab: string; path: string; html: string }[];
/**
 * The "more" tab: every package of this one's kind, with its picture, name and slogan.
 * @param options The package, and the folder of the card pictures.
 * @returns The HTML.
 */
export function familyMore(options: { id: string; cards?: string }): string;
/**
 * The "use" tab: the install line, the links to the guides, API reference, repository and npm page, and the package's own embed panel and examples.
 * @param options The package, its own HTML, and the addresses of its guides and API reference. `docs: null` is for a site without guides. The install line and links go where the HTML has `<!--family:install-->`, or else first.
 * @returns The HTML.
 */
export function familyUse(options: { id: string; html?: string; docs?: string | null; api?: string }): string;
/**
 * The family embed builder, as a function that a site writes into a browser module with `toString()`.
 * @param config The maker, its options and the code a format writes.
 * @returns The builder, as the page uses it.
 */
export function familyEmbedBuilder(config: Record<string, unknown>): unknown;
