export { DEFAULT_MAX, filterSearches, parseHistory, parseMax, rememberSearch, removeSearch } from "./history.ts";

/** English, Japanese and French labels. The remove label goes around the search text. */
export const WORDS = {
  en: { recent: "Recent searches", clear: "Clear all", remove: (text: string) => `Remove ${text} from recent searches` },
  ja: { recent: "最近の検索", clear: "すべて消去", remove: (text: string) => `「${text}」を検索履歴から削除` },
  fr: { recent: "Recherches récentes", clear: "Tout effacer", remove: (text: string) => `Retirer «\u00a0${text}\u00a0» des recherches récentes` },
};

export const TAG = "kazoku-recent-searches";
export const PICK_EVENT = "kazoku-recentpick";
export const CHANGE_EVENT = "kazoku-recentchange";

export interface RecentPickDetail {
  text: string;
}

export interface RecentChangeDetail {
  /** A copy of the full history, newest first. */
  items: string[];
  reason: "remember" | "remove" | "clear";
}
