// The labels, in English, Japanese and French. A test checks that every key is in all three.
export interface FilterWords {
  /** The name of the whole bar, the phone's button and the sheet's title. */
  filters: string;
  /** The chip text when nothing is chosen: "Month: any". */
  any: string;
  /** The chip text when more than one is chosen; `{n}` is the number. */
  chosen: string;
  /** The sheet's button that shows the results; `{n}` is the number the page gives as `resultCount`. */
  show: string;
  /** The same button when the page has not set a count. */
  showResults: string;
  /** The sheet's button that turns every filter off. */
  clear: string;
  /** The sheet's button that closes it. */
  close: string;
  /** Added to the phone button's name for screen readers, for the active filters; `{n}` is the number. */
  active: string;
  /** The panel layout's count of matches; `{n}` is `resultCount` and `{total}` is `totalCount`. */
  of: string;
  /** The same when the page gives no total; `{n}` is the number. */
  results: string;
  /** The button that shows the rest of a long group's options; `{n}` is how many are hidden. */
  more: string;
  /** The same button once they are all shown. */
  less: string;
  /** In the box that finds an option in a long group. */
  find: string;
  /** Shown when no option has the text in that box. */
  noOption: string;
  /** The name of the panel's last row, which holds the folded groups. */
  moreFilters: string;
  /** A chip's name for screen readers; `{filter}` is the chip's text. */
  remove: string;
  /** The name of the list of chosen filters, for screen readers. */
  chosenList: string;
  /** Before the first box of a range. */
  from: string;
  /** Before the second box of a range. */
  to: string;
  /** A range with both ends; `{from}` and `{to}` are the numbers. */
  between: string;
  /** A range with a start only; `{from}` is the number. */
  atLeast: string;
  /** A range with an end only; `{to}` is the number. */
  atMost: string;
  /** Under the boxes when the first number is above the second. */
  badOrder: string;
  /** Under the boxes when one holds something that is not a number of 0 or more. */
  badNumber: string;
  /** Under a range's boxes when a number is too short, as "198" is for a year. {n} is the number of digits. */
  badDigits: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, FilterWords> = {
  en: { filters: "Filters", any: "any", chosen: "{n} chosen", show: "Show {n}", showResults: "Show results", clear: "Clear all", close: "Close", active: "{n} active", of: "{n} of {total}", results: "Matches: {n}", more: "More ({n})", less: "Fewer", find: "Find", noOption: "Nothing matches.", moreFilters: "More filters", remove: "Remove {filter}", chosenList: "Chosen filters", from: "From", to: "To", between: "{from}–{to}", atLeast: "≥ {from}", atMost: "≤ {to}", badOrder: "“From” cannot be more than “To”.", badNumber: "Enter a number, 0 or more.", badDigits: "Enter all {n} digits." },
  ja: { filters: "絞り込み", any: "指定なし", chosen: "{n}件選択中", show: "{n}件を表示", showResults: "結果を表示", clear: "すべて解除", close: "閉じる", active: "{n}項目を指定中", of: "{total}件中{n}件", results: "{n}件", more: "もっと見る（あと{n}件）", less: "表示を減らす", find: "検索", noOption: "一致するものはありません。", moreFilters: "その他の条件", remove: "「{filter}」を解除", chosenList: "選択中の条件", from: "下限", to: "上限", between: "{from}〜{to}", atLeast: "{from}〜", atMost: "〜{to}", badOrder: "「下限」が「上限」より大きくなっています。", badNumber: "0以上の数を入力してください。", badDigits: "{n}桁で入力してください。" },
  fr: { filters: "Filtres", any: "peu importe", chosen: "{n} sélections", show: "Afficher {n}", showResults: "Afficher les résultats", clear: "Tout effacer", close: "Fermer", active: "Actifs\u00a0: {n}", of: "{n} sur {total}", results: "Résultats\u00a0: {n}", more: "Afficher plus ({n})", less: "Afficher moins", find: "Rechercher", noOption: "Aucun résultat.", moreFilters: "Autres filtres", remove: "Retirer «\u00a0{filter}\u00a0»", chosenList: "Filtres choisis", from: "De", to: "À", between: "{from}–{to}", atLeast: "≥\u00a0{from}", atMost: "≤\u00a0{to}", badOrder: "«\u00a0De\u00a0» ne peut pas dépasser «\u00a0À\u00a0».", badNumber: "Saisissez un nombre égal ou supérieur à 0.", badDigits: "Saisissez les {n} chiffres." },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<FilterWords> = {}): FilterWords => ({ ...WORDS[language], ...overrides });
