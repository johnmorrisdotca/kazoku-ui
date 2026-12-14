// The labels, in English, Japanese and French. Every key is in all three; a test holds that. The button names the layout a press gives: "Wide" in Normal, "Normal" in Wide.
export interface WideWords {
  /** The group's name for a screen reader. */
  group: string;
  /** The button in Normal: press for wide. */
  wide: string;
  /** The button in Wide: press for normal. */
  normal: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, WideWords> = {
  en: { group: "Page layout", wide: "Wide", normal: "Normal" },
  ja: { group: "ページの幅", wide: "ワイド", normal: "標準" },
  fr: { group: "Mise en page", wide: "Large", normal: "Normal" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<WideWords> = {}): WideWords => ({ ...WORDS[language], ...overrides });
