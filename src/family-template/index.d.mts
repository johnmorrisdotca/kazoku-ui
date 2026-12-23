/** One package of the family. */
export interface FamilyMember {
  /** The package's id, which is its repository name and the end of its npm name. */
  id: string;
  /** The name as the footer shows it. */
  name: string;
  /** The name as it is written in Japanese. */
  kana: string;
  /** For a package that is not under MIT: the licence's name and the file that holds it. */
  licence?: { name: string; file: string };
  /** The repository's address, when it is not the family's usual one. */
  repo?: string;
  /** The demo site's address, when it is not the family's usual one. */
  site?: string;
}
/** A group of the footer's family list. */
export interface FamilyGroup {
  id: string;
  en: string;
  ja: string;
  members: string[];
}
/** One link of the header: a page tab, or, with `group: "resources"`, a link in the Resources menu. */
export interface HeaderLink {
  /** Where it goes. */
  href: string;
  /** The key in the page's words that says it. */
  say: string;
  /** `"resources"` puts the link in the Resources menu. */
  group?: string;
  /** Other files that count as this link being the current page. */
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
/** The packages, in the order the footer lists them. */
export const FAMILY: FamilyMember[];
/** The footer's groups of packages. */
export const FAMILY_GROUPS: FamilyGroup[];
/** The ids of packages that are not on npm yet. */
export const FAMILY_NOT_ON_NPM: string[];
/** The ids of members that are applications, never npm packages: no npm pill, and a footer that says they run on the reader's own computer. */
export const FAMILY_APPS: string[];
/** Packages under the scope that are not demo sites, so are not in FAMILY: the shared library itself. */
export const FAMILY_NOT_SITES: string[];
/** The ids in `published` that FAMILY does not list and FAMILY_NOT_SITES does not excuse. */
export function familyMissing(published: string[]): string[];
/** One English line on each package. */
export const FAMILY_PITCH: Record<string, string>;
/** One Japanese line on each package. */
export const FAMILY_PITCH_JA: Record<string, string>;
/** The table cloths of the header's patches. */
export const FAMILY_CLOTHS: Record<string, { felt: string; deep: string; ink: string }>;
/** The words the shared header and footer say themselves, in both languages. */
export const FAMILY_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };
/** The source of the classic script that gives a page the Help switch, the cloth and `familyLanguage`. */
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
 * The header: the name, the pitch, the page links, and the one Menu that holds the settings (language, cloth, the package's own rows, theme, Help, GitHub, npm).
 * @param options The package, the page links, the file being built, and the package's own settings rows.
 * @returns The header's HTML.
 */
export function familyHeader(options: { id: string; links?: readonly HeaderLink[]; current?: string; settings?: readonly HeaderSetting[] }): string;
/**
 * The line shown only in Japanese: that the Japanese has not yet been read by a native reader.
 * @param options The package.
 * @returns The HTML.
 */
export function familyUnreviewed(options: { id: string }): string;
/**
 * The footer: the page's note, the install line, the licence and the family, this package marked as the one being read.
 * @param options The package.
 * @returns The footer's HTML.
 */
export function familyFooter(options: { id: string }): string;
/**
 * The family embed builder's behaviour, as a function a site writes into a browser module with `toString()`.
 * @param config The maker, its options and the code a format writes.
 * @returns The builder, as the page uses it.
 */
export function familyEmbedBuilder(config: Record<string, unknown>): unknown;
