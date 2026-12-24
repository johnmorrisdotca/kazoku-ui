// The labels, in English, Japanese and French. A test checks that every key is in all three.
export interface SpeedWords {
  /** The group's name, shown before the buttons and read by a screen reader. */
  group: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, SpeedWords> = {
  en: { group: "Speed" },
  ja: { group: "速さ" },
  fr: { group: "Vitesse" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<SpeedWords> = {}): SpeedWords => ({ ...WORDS[language], ...overrides });
