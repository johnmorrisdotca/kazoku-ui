// The parts of the data door's types that the interface uses, and functions that turn them into text: a source's terms and a credit line.
// There is no DOM, so the page frame, the layers panel and builds can all use it.
//
// TODO: `DoorSourceInfo` and `DoorCredit` are reduced copies of `SourceInfo` and `Credit` in `templates/data-door.ts`, limited to what the interface uses.
// Import the types from the template and delete these; `creditsText` and `licenceText` stay (the door's `creditLine` is for a package's footer, `creditsText` is for the page frame).
import type { Language } from "./language.ts";

/** A word or name in both languages. */
export interface Bilingual {
  en: string;
  ja: string;
  fr?: string;
}

/** The data door's description of a source: its name, its credit line, its licence and its page. */
export interface DoorSourceInfo {
  id: string;
  name: Bilingual;
  credit: Bilingual;
  /** `nameJa` is the name in Japanese for a Japanese line (a source's own terms, `"UCAC4の利用条件"`); if omitted, an ordinary phrase is translated automatically and an identifier is left as it is. */
  licence: { name: string; nameJa?: string; url: string; nonCommercial?: boolean; shareAlike?: boolean };
  url: string;
}

/** What a view's `credits()` returns for each source that drew something in the last frame. */
export interface DoorCredit {
  source: DoorSourceInfo;
  /** True for the package's own bundled data, which the layers panel cannot switch off. */
  own: boolean;
  /** The number of marks or tiles drawn from it. */
  used: number;
}

/** Licence names that are plain phrases, not identifiers, and so are translated: "Public domain" is パブリックドメイン. Identifiers such as "CC BY-NC 3.0 IGO" are names and are not translated. A test checks that this table matches the one in `templates/data-door.ts`. */
export const JA_LICENCE_NAMES: Readonly<Record<string, string>> = { "public domain": "パブリックドメイン", "published for use with credit": "出典を示せば利用可" };

const FR_LICENCE_NAMES: Readonly<Record<string, string>> = { "public domain": "Domaine public", "published for use with credit": "Publié pour utilisation avec mention de la source" };

/** The licence's name in the language: in Japanese the source's own `nameJa` first, then a plain phrase translated; in French a plain phrase translated; identifiers are unchanged. */
export function licenceName(info: DoorSourceInfo, language: Language = "en"): string {
  if (language === "fr") return FR_LICENCE_NAMES[info.licence.name.trim().toLowerCase()] || info.licence.name;
  if (language !== "ja") return info.licence.name;
  return info.licence.nameJa?.trim() || JA_LICENCE_NAMES[info.licence.name.trim().toLowerCase()] || info.licence.name;
}

/**
 * A source's terms as text: the licence name, plus "non-commercial" or "share-alike" where they apply, so pages always show the terms of their data. In Japanese the terms follow the
 * name in full-width parentheses: "CC BY-NC 3.0 IGO（非営利のみ、同一条件で共有）".
 * @example
 * licenceText(info, WORDS.en); // "CC BY-NC 3.0 IGO (non-commercial)"
 */
export function licenceText(info: DoorSourceInfo, words: { nonCommercial: string; shareAlike: string }, language: Language = "en"): string {
  const flags = [info.licence.nonCommercial === true ? words.nonCommercial : "", info.licence.shareAlike === true ? words.shareAlike : ""].filter((flag) => flag !== "");
  const name = licenceName(info, language);
  if (flags.length === 0) return name;
  return language === "ja" ? `${name}（${flags.join("、")}）` : `${name} (${flags.join(", ")})`;
}

/**
 * Builds a credit line from a view's `credits()`: each source's credit and licence, the package's own first, joined with semicolons and ending with a full stop. In Japanese the licence goes in one pair of （） and the sources are joined with ／, with no full stop. An empty list gives an empty string.
 * @example
 * creditsText(view.credits(), "en", WORDS.en); // "Yale Bright Star Catalogue, public domain (Public domain); UCAC4 … (CC0 1.0)."
 */
export function creditsText(credits: readonly DoorCredit[], language: Language, words: { nonCommercial: string; shareAlike: string }): string {
  const ordered = [...credits.filter((credit) => credit.own), ...credits.filter((credit) => !credit.own)];
  const ja = language === "ja";
  const parts = ordered.map((credit) => {
    const text = credit.source.credit[language] || credit.source.credit.en;
    if (!ja) return `${text} (${licenceText(credit.source, words)})`;
    // Japanese: one pair of full-width parentheses containing the licence name and its terms, separated by "、".
    const { licence } = credit.source;
    const terms = [licenceName(credit.source, language), licence.nonCommercial === true ? words.nonCommercial : "", licence.shareAlike === true ? words.shareAlike : ""].filter((term) => term !== "");
    return `${text}（${terms.join("、")}）`;
  });
  return parts.length === 0 ? "" : ja ? parts.join("／") : `${parts.join("; ")}.`;
}
