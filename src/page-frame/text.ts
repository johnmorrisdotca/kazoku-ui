// A page's text in one table. The title, the header line and the description all come from it, so they always agree.
import { type Language } from "./words.ts";

/** A page's text in one language. */
export interface PageText {
  /** The package's name as written in that language: "Hoshi Stars". */
  name: string;
  /** What this page shows, in plain words for a person who has never heard of the package: "Every one of the 88 constellations, pictured". */
  what: string;
  /** The page's description, for a search result and a shared link: one or two sentences. */
  description: string;
}

/** A page's text in each language. English is required and is the fallback for missing languages. */
export interface PageTexts {
  en: PageText;
  ja?: PageText;
  fr?: PageText;
}

/** The text for `language`, or English if there is none. */
export const pickText = (texts: PageTexts, language: Language): PageText => texts[language] ?? texts.en;

/**
 * The page's `<title>`: the package's name, then what the page shows ("Hoshi Stars: The 88 constellations"; in Japanese a full-width colon, in French a no-break space before it).
 *
 * @example
 * pageTitle({ name: "Hoshi Stars", what: "The 88 constellations", description: "…" }); // "Hoshi Stars: The 88 constellations"
 */
export function pageTitle(text: Pick<PageText, "name" | "what">, language: Language = "en"): string {
  if (text.what === "") return text.name;
  return `${text.name}${language === "ja" ? "：" : language === "fr" ? "\u00a0: " : ": "}${text.what}`;
}

/** Escapes text for use in HTML, between tags or inside a double-quoted attribute. */
export const escapeHtml = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
