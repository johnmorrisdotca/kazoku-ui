export { DEFAULT_STORE_KEY, FILE_VERSION, favouriteId, filterFavourites, groupByKind, mergeFavourites, parseFavourites, readFavourite, safeLink, stringifyFavourites, titleIn, visibleFavourites, type Favourite, type FavouriteInput, type FavouritesFile } from "./model.ts";
export { createFavourites, favouritesFor, type FavouriteChange, type FavouritesOptions, type FavouritesStore, type SyncAdapter } from "./store.ts";
export { languageOf, WORDS, wordsFor, type FavouritesWords, type Language } from "./words.ts";

export const TAG = "kazoku-favourites";
export const BUTTON_TAG = "kazoku-favourite-button";
/** Fired by the button and the panel (bubbling and composed) after a favourite is saved, removed or given a note. `detail` is `{ id, saved, reason }`. */
export const EVENT = "kazoku-favouritechange";
