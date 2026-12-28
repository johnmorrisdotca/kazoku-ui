/** One package of the family. */
export interface FamilyMember {
  /** The package's id, which is its repository name and the end of its npm name. */
  id: string;
  /** The name shown in the footer. */
  name: string;
  /** The name in Japanese. */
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
/** The packages, one row each, in the order of their main groups. */
export const FAMILY: FamilyMember[];
/** The footer's groups of packages. */
export const FAMILY_GROUPS: FamilyGroup[];
/** The id of the second group of each package that is in two. */
export const FAMILY_SECOND_GROUP: Record<string, string>;
/**
 * The groups in the order a package's page lists them: its main group, its second, then the rest in the default order.
 * @param id A package's id. Any other value gets the default order.
 * @returns A new list of the groups.
 */
export function familyGroupsFor(id: string): FamilyGroup[];
/** The ids of packages that are not on npm yet. */
export const FAMILY_NOT_ON_NPM: string[];
/** The ids of members that are applications, which are never npm packages: they get no npm pill, and the footer says they run on the user's own computer. */
export const FAMILY_APPS: string[];
/** Packages under the scope that have no demo site and so are not in FAMILY, such as the shared library. */
export const FAMILY_NOT_SITES: string[];
/** The ids in `published` that FAMILY does not list and FAMILY_NOT_SITES does not list. */
export function familyMissing(published: string[]): string[];
/** One short sentence for each package, shown large under its name. */
export const FAMILY_SLOGAN: Record<string, string>;
/** One English line on each package. */
export const FAMILY_PITCH: Record<string, string>;
/** One Japanese line on each package. */
export const FAMILY_PITCH_JA: Record<string, string>;
/** The table cloth colours offered by the header's patches. */
export const FAMILY_CLOTHS: Record<string, { felt: string; deep: string; ink: string }>;
/** The built-in text of the shared header and footer, in both languages. */
export const FAMILY_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };
/** The source of the classic script that provides the Help switch, the cloth choice and `familyLanguage`. */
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
 * The footer: the page's note, the install line, the licence and the family, with this package's groups first and the package marked as the current one.
 * @param options The package.
 * @returns The footer's HTML.
 */
export function familyFooter(options: { id: string }): string;
/**
 * The family embed builder, as a function that a site writes into a browser module with `toString()`.
 * @param config The maker, its options and the code a format writes.
 * @returns The builder, as the page uses it.
 */
export function familyEmbedBuilder(config: Record<string, unknown>): unknown;
