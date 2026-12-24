// The labels, in English, Japanese and French. A test checks that every key is in all three.
export interface ThemeWords {
  group: string;
  light: string;
  dark: string;
  auto: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, ThemeWords> = {
  en: { group: "Colour theme", light: "Light", dark: "Dark", auto: "Auto" },
  ja: { group: "テーマ", light: "ライト", dark: "ダーク", auto: "自動" },
  fr: { group: "Thème de couleurs", light: "Clair", dark: "Sombre", auto: "Auto" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<ThemeWords> = {}): ThemeWords => ({ ...WORDS[language], ...overrides });
