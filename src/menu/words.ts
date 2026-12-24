// The labels, in English, Japanese and French. A test checks that every key is in all three.
export interface MenuWords {
  settings: string;
  resources: string;
  menu: string;
  close: string;
}

export type Language = "en" | "ja" | "fr";

/** Which menu the button is labelled as. The default is Settings. */
export type MenuWhich = "settings" | "resources" | "menu";

export const WORDS: Record<Language, MenuWords> = {
  en: { settings: "Settings", resources: "Resources", menu: "Menu", close: "Close" },
  ja: { settings: "設定", resources: "資料", menu: "メニュー", close: "閉じる" },
  fr: { settings: "Paramètres", resources: "Ressources", menu: "Menu", close: "Fermer" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<MenuWords> = {}): MenuWords => ({ ...WORDS[language], ...overrides });

/** Parses `resources` (the resources menu) or `menu` (the page's single Menu). Anything else, including a missing value, is Settings. */
export function parseWhich(value: string | null | undefined): MenuWhich {
  const which = value?.trim().toLowerCase();
  return which === "resources" || which === "menu" ? which : "settings";
}
