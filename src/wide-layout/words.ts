// The labels, in English, Japanese and French. A test checks that every key is in all three. The button is labelled with the layout a press switches to: "Wide" in Normal, "Normal" in Wide.
export interface WideWords {
  /** The group's name for screen readers. */
  group: string;
  /** The button in Normal, which switches to Wide. */
  wide: string;
  /** The button in Wide, which switches to Normal. */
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
