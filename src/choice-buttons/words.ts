// The labels, in English, Japanese and French. Every key is in all three; a test holds that.
export interface ChoiceWords {
  /** The name of the group of buttons, said by a screen reader and shown above them, when the page gives none. */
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
