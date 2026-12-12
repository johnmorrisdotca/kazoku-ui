// Importing this registers <kazoku-favourite-button> and <kazoku-favourites>, each unless its tag is already taken.
import { FavouriteButtonElement, FavouritesElement } from "./element.ts";
import { BUTTON_TAG, TAG } from "./index.ts";

export function defineFavourites(registry: CustomElementRegistry = customElements): boolean {
  let defined = false;
  if (registry.get(BUTTON_TAG) === undefined) {
    registry.define(BUTTON_TAG, FavouriteButtonElement);
    defined = true;
  }
  if (registry.get(TAG) === undefined) {
    registry.define(TAG, FavouritesElement);
    defined = true;
  }
  return defined;
}

defineFavourites();
