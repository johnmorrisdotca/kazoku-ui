// The labels, in English, Japanese and French. Every key is in all three; a test holds that.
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

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, DetailViewWords> = {
  en: { close: "Close", previous: "Previous", next: "Next", tabs: "Sections" },
  ja: { close: "閉じる", previous: "前へ", next: "次へ", tabs: "項目" },
  fr: { close: "Fermer", previous: "Précédent", next: "Suivant", tabs: "Sections" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<DetailViewWords> = {}): DetailViewWords => ({ ...WORDS[language], ...overrides });
