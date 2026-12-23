// The labels, in English, Japanese and French. Every key is in all three; a test holds that.
export interface FilterWords {
  /** The name of the whole bar, the phone's button and the sheet's title. */
  filters: string;
  /** What a chip says when nothing is chosen: "Month: any". */
  any: string;
  /** What a chip says when more than one is chosen; `{n}` is the number. */
  chosen: string;
  /** The sheet's button that shows the results; `{n}` is the number the page gives as `resultCount`. */
  show: string;
  /** The same button when the page has not given a count. */
  showResults: string;
  /** The sheet's button that turns every filter off. */
  clear: string;
  /** The sheet's button that closes it. */
  close: string;
  /** What a screen reader adds to the phone's button for the filters that are on; `{n}` is the number. */
  active: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, FilterWords> = {
  en: { filters: "Filters", any: "any", chosen: "{n} chosen", show: "Show {n}", showResults: "Show results", clear: "Clear all", close: "Close", active: "{n} active" },
  ja: { filters: "絞り込み", any: "指定なし", chosen: "{n}件選択中", show: "{n}件を表示", showResults: "結果を表示", clear: "すべて解除", close: "閉じる", active: "{n}項目を指定中" },
  fr: { filters: "Filtres", any: "peu importe", chosen: "{n} sélections", show: "Afficher {n}", showResults: "Afficher les résultats", clear: "Tout effacer", close: "Fermer", active: "Actifs\u00a0: {n}" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<FilterWords> = {}): FilterWords => ({ ...WORDS[language], ...overrides });
