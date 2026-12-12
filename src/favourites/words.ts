// The labels, in English and Japanese. Every key is in both; a test holds that.
export interface FavouritesWords {
  /** The panel's title. */
  title: string;
  search: string;
  empty: string;
  noMatch: string;
  note: string;
  added: string;
  exportAll: string;
  importFile: string;
  clearAll: string;
  importBad: string;
  /** The button's name for a favourite called `title`, saved or not. */
  save: (title: string) => string;
  unsave: (title: string) => string;
  remove: (title: string) => string;
  noteFor: (title: string) => string;
  count: (n: number) => string;
  imported: (n: number) => string;
  removed: (title: string) => string;
}

export type Language = "en" | "ja";

export const WORDS: Record<Language, FavouritesWords> = {
  en: {
    title: "My favourites",
    search: "Search favourites",
    empty: "No favourites yet. Press the heart on anything to keep it here.",
    noMatch: "No favourite matches.",
    note: "Note",
    added: "Added",
    exportAll: "Export",
    importFile: "Import",
    clearAll: "Remove all",
    importBad: "That file is not a list of favourites.",
    save: (title) => `Add ${title} to favourites`,
    unsave: (title) => `Remove ${title} from favourites`,
    remove: (title) => `Remove ${title}`,
    noteFor: (title) => `Note for ${title}`,
    count: (n) => `${n} favourite${n === 1 ? "" : "s"}`,
    imported: (n) => `Imported ${n} favourite${n === 1 ? "" : "s"}.`,
    removed: (title) => `Removed ${title}.`,
  },
  ja: {
    title: "お気に入り",
    search: "お気に入りを検索",
    empty: "お気に入りはまだありません。ハートを押すと、ここに残ります。",
    noMatch: "一致するお気に入りはありません。",
    note: "メモ",
    added: "追加した日",
    exportAll: "書き出す",
    importFile: "読み込む",
    clearAll: "すべて外す",
    importBad: "このファイルは、お気に入りの一覧ではありません。",
    save: (title) => `「${title}」をお気に入りに追加`,
    unsave: (title) => `「${title}」をお気に入りから外す`,
    remove: (title) => `「${title}」を外す`,
    noteFor: (title) => `「${title}」のメモ`,
    count: (n) => `${n}件`,
    imported: (n) => `${n}件を読み込みました。`,
    removed: (title) => `「${title}」を外しました。`,
  },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^ja\b/i.test(lang ?? "") ? "ja" : "en");

export const wordsFor = (language: Language): FavouritesWords => WORDS[language];
