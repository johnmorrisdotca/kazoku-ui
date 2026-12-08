// The labels, in English and Japanese. Every key is in both; a test holds that.
export interface DetailViewWords {
  /** The close button: it returns to the list. */
  close: string;
  /** The button and key for the item before this one. */
  previous: string;
  /** The button and key for the item after this one. */
  next: string;
  /** The tab row's name for a screen reader. */
  tabs: string;
}

export type Language = "en" | "ja";

export const WORDS: Record<Language, DetailViewWords> = {
  en: { close: "Close", previous: "Previous", next: "Next", tabs: "Sections" },
  ja: { close: "閉じる", previous: "前へ", next: "次へ", tabs: "項目" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<DetailViewWords> = {}): DetailViewWords => ({ ...WORDS[language], ...overrides });
