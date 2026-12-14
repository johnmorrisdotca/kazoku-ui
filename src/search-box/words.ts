// The search box's labels, in English, Japanese and French. Every key is in all three; a test holds that. Result names are not here: the page's source returns those in the reader's language.
export interface SearchBoxWords {
  /** The box's accessible name and its placeholder. */
  search: string;
  /** The name of the row of kind chips. */
  kinds: string;
  /** The chip that clears the narrowing. */
  all: string;
  /** The row that narrows to one group. `{n}` is the group's total. */
  seeAll: string;
  /** The row that draws the next window of a narrowed group. */
  showMore: string;
  /** The count line under a narrowed list that has more rows than are drawn. `{n}` is the rows drawn, `{total}` the group's total. */
  showing: string;
  /** What the popup says when nothing matches. */
  empty: string;
  /** What the popup says while an answer is on its way. */
  searching: string;
  /** What the popup says when the page's source fails. */
  failed: string;
  /** The name of the popup of results. */
  results: string;
  /** One result, as a phrase. `{n}` is the number. */
  countOne: string;
  /** Several results, as a phrase. `{n}` is the number. */
  countMany: string;
  /** Said once an answer arrives: how many in all, then the kinds. `{count}` is the phrase for the total, `{kinds}` the list. */
  announce: string;
  /** One kind and its count inside the announcement. `{label}` is the kind's name, `{n}` its total. */
  kindCount: string;
  /** What separates the kinds in the announcement, and a kind from its count once narrowed. */
  join: string;
  /** What a row without actions of its own does, as an action id's label. */
  open: string;
  /** The name of the button that holds the actions that do not fit on a narrow row. */
  more: string;
  /** A toggle action's new state when it is on, said after the row (`Favourite Mars, on`). */
  on: string;
  /** A toggle action's new state when it is off. */
  off: string;
  /** The name of the preview pane (a region), and what is said when its sheet opens on a narrow screen. */
  preview: string;
  /** What the pane says before a row is highlighted. */
  previewHint: string;
  /** What the pane says while a preview is on its way and nothing is shown yet. */
  previewLoading: string;
  /** What the pane says when a preview could not be loaded. */
  previewFailed: string;
  /** The name of the button that opens a row's preview on a narrow screen. */
  details: string;
  /** The button that closes the preview sheet and returns to the list. */
  back: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, SearchBoxWords> = {
  en: {
    search: "Search",
    kinds: "Kinds",
    all: "All",
    seeAll: "See all {n}",
    showMore: "Show more",
    showing: "Showing {n} of {total}",
    empty: "No matches",
    searching: "Searching…",
    failed: "The search failed",
    results: "Results",
    countOne: "{n} result",
    countMany: "{n} results",
    announce: "{count}: {kinds}",
    kindCount: "{label} {n}",
    join: ", ",
    open: "Open",
    more: "More actions",
    on: "on",
    off: "off",
    preview: "Preview",
    previewHint: "Point at a result, or move to one with the arrow keys, to preview it.",
    previewLoading: "Loading…",
    previewFailed: "The preview could not be loaded.",
    details: "Details",
    back: "Back to results",
  },
  ja: {
    search: "検索",
    kinds: "種類",
    all: "すべて",
    seeAll: "{n}件すべてを見る",
    showMore: "もっと見る",
    showing: "{total}件中{n}件を表示",
    empty: "一致するものはありません",
    searching: "検索中…",
    failed: "検索できませんでした",
    results: "検索結果",
    countOne: "{n}件",
    countMany: "{n}件",
    announce: "{count}：{kinds}",
    kindCount: "{label}{n}件",
    join: "、",
    open: "開く",
    more: "その他の操作",
    on: "オン",
    off: "オフ",
    preview: "プレビュー",
    previewHint: "結果にポインターを合わせるか、矢印キーで選ぶと、プレビューが表示されます。",
    previewLoading: "読み込み中…",
    previewFailed: "プレビューを読み込めませんでした。",
    details: "詳細",
    back: "結果に戻る",
  },
  fr: {
    search: "Rechercher",
    kinds: "Types",
    all: "Tous",
    seeAll: "Voir les {n}",
    showMore: "Afficher plus",
    showing: "{n} affichés sur {total}",
    empty: "Aucun résultat",
    searching: "Recherche en cours…",
    failed: "La recherche a échoué",
    results: "Résultats",
    countOne: "{n} résultat",
    countMany: "{n} résultats",
    announce: "{count}\u00a0: {kinds}",
    kindCount: "{label} {n}",
    join: ", ",
    open: "Ouvrir",
    more: "Autres actions",
    on: "activé",
    off: "désactivé",
    preview: "Aperçu",
    previewHint: "Pointez un résultat, ou passez de l'un à l'autre avec les touches fléchées, pour en voir l'aperçu.",
    previewLoading: "Chargement…",
    previewFailed: "L'aperçu n'a pas pu être chargé.",
    details: "Détails",
    back: "Retour aux résultats",
  },
};

/**
 * Japanese for a `lang` that starts with ja, French for one that starts with fr, English for anything else.
 *
 * @example
 * languageOf("ja-JP"); // "ja"
 */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

/**
 * The words for a language, with any key a page wants said another way replaced.
 *
 * @example
 * wordsFor("en", { search: "Find a star" }).search; // "Find a star"
 */
export const wordsFor = (language: Language, overrides: Partial<SearchBoxWords> = {}): SearchBoxWords => ({ ...WORDS[language], ...overrides });

/**
 * `n` as a phrase: "1 result", "12 results" (English), "12件" (Japanese).
 *
 * @example
 * countPhrase(WORDS.en, 12); // "12 results"
 */
export function countPhrase(words: SearchBoxWords, n: number): string {
  return (n === 1 ? words.countOne : words.countMany).replace("{n}", String(n));
}
