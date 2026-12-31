// The labels, in English, Japanese and French. A test checks that every key is in all three. The button is labelled with what a press does.
export interface FullWords {
  /** The button on the page, which opens the full window. */
  open: string;
  /** The button in the full window, which goes back to the page. */
  close: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, FullWords> = {
  en: { open: "Full screen", close: "Exit full screen" },
  ja: { open: "全画面表示", close: "全画面表示を終了" },
  fr: { open: "Plein écran", close: "Quitter le plein écran" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<FullWords> = {}): FullWords => ({ ...WORDS[language], ...overrides });
