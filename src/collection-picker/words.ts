// The collection picker's labels, in English, Japanese and French. Item names are not here: the page passes those in.
export interface CollectionWords {
  search: string;
  suggestions: string;
  chosen: string;
  add: string;
  remove: string;
  up: string;
  down: string;
  empty: string;
  none: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, CollectionWords> = {
  en: {
    search: "Search",
    suggestions: "Suggestions",
    chosen: "Chosen",
    add: "Add",
    remove: "Remove",
    up: "Move up",
    down: "Move down",
    empty: "Nothing matches",
    none: "Nothing chosen yet",
  },
  ja: {
    search: "検索",
    suggestions: "候補",
    chosen: "選んだもの",
    add: "加える",
    remove: "外す",
    up: "上へ",
    down: "下へ",
    empty: "見つかりません",
    none: "まだ何も選んでいません",
  },
  fr: {
    search: "Rechercher",
    suggestions: "Suggestions",
    chosen: "Éléments choisis",
    add: "Ajouter",
    remove: "Retirer",
    up: "Monter",
    down: "Descendre",
    empty: "Aucun résultat",
    none: "Rien n'est encore choisi",
  },
};

/** Japanese for a `lang` that starts with ja, French for one that starts with fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<CollectionWords> = {}): CollectionWords => ({ ...WORDS[language], ...overrides });
