// The labels, in English, Japanese and French. A test checks that every key is in all three.
export interface ChoiceWords {
  /** The default name of the button group, shown above it and read by a screen reader. */
  group: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, ChoiceWords> = {
  en: { group: "Choice" },
  ja: { group: "選択" },
  fr: { group: "Choix" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<ChoiceWords> = {}): ChoiceWords => ({ ...WORDS[language], ...overrides });
