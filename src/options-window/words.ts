// The labels, in English, Japanese and French. The gesture instructions come from the view controls, so the wording is defined once.
import { wordsFor as viewWords } from "../view-controls/words.ts";

export interface OptionsWords {
  /** The window's default name. */
  group: string;
  /** The button that collapses the window to its title. */
  collapse: string;
  /** The title chip that opens a collapsed window. */
  expand: string;
  /** The ? button. */
  help: string;
  /** The same button while help is open. */
  closeHelp: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, OptionsWords> = {
  en: { group: "Options", collapse: "Collapse", expand: "Open", help: "Help", closeHelp: "Close help" },
  ja: { group: "オプション", collapse: "折りたたむ", expand: "開く", help: "ヘルプ", closeHelp: "ヘルプを閉じる" },
  fr: { group: "Options", collapse: "Réduire", expand: "Ouvrir", help: "Aide", closeHelp: "Fermer l'aide" },
};

/** Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<OptionsWords> = {}): OptionsWords => ({ ...WORDS[language], ...overrides });

/** The view's mouse and keyboard instructions in the user's language, the same text the view controls show. */
export const gestureHelp = (language: Language): string => viewWords(language).gestures;
