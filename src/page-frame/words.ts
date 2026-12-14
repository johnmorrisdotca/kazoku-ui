// The labels, in English, Japanese and French. Every key is in all three; a test holds that. They are the words the part says itself (Home, the sheets link, the credits link, the
// landmark names); the page's own words (its name, what the page shows, its credits) come from the page.
export interface PageFrameWords {
  /** The link to the demo's home page. */
  home: string;
  /** The link to the printable sheets. */
  sheets: string;
  /** The link to the credits page, and the lead-in to a page's own credit line. */
  credits: string;
  /** The name of the header's links for a screen reader. */
  site: string;
  /** What stands between the package's name and what the page shows: a colon. */
  colon: string;
  /** The footer line of a view: what is true of the positions drawn. */
  positions: string;
  /** The footer's "Drawn with <package>". */
  drawnWith: string;
  /** The footer's lead-in to the link to every source. */
  sourcesLead: string;
  /** The footer's link to how to cite the page. */
  cite: string;
  /** The footer's link to the printable sheets. */
  sheetsToPrint: string;
  /** The terms a credit line names, after a licence. */
  nonCommercial: string;
  shareAlike: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, PageFrameWords> = {
  en: { home: "Home", sheets: "Printable sheets", credits: "Data and credits", site: "This site", colon: ": ", positions: "Positions computed for the time shown", drawnWith: "Drawn with", sourcesLead: "Sources for every number on this page:", cite: "How to cite", sheetsToPrint: "Sheets to print", nonCommercial: "non-commercial", shareAlike: "share-alike" },
  ja: { home: "ホーム", sheets: "印刷用シート", credits: "データと出典", site: "このサイト", colon: "：", positions: "位置は表示中の時刻で計算しています", drawnWith: "描画に使用：", sourcesLead: "このページのすべての数値の出典：", cite: "引用のしかた", sheetsToPrint: "印刷用シート", nonCommercial: "非営利のみ", shareAlike: "同一条件で共有" },
  fr: { home: "Accueil", sheets: "Feuilles imprimables", credits: "Données et crédits", site: "Ce site", colon: "\u00a0: ", positions: "Positions calculées pour l'heure affichée", drawnWith: "Réalisé avec", sourcesLead: "Sources de chaque nombre de cette page\u00a0:", cite: "Comment citer", sheetsToPrint: "Feuilles à imprimer", nonCommercial: "usage non commercial", shareAlike: "partage dans les mêmes conditions" },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language, overrides: Partial<PageFrameWords> = {}): PageFrameWords => ({ ...WORDS[language], ...overrides });
