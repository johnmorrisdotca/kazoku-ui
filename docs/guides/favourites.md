---
title: Favourites
section: how-to
order: 31
description: A heart button for any item and a My favourites panel, stored on the device, with export, import and optional sync to an account.
---

`<kazoku-favourite-button>` is the heart button on an item, and `<kazoku-favourites>` is the "My favourites" panel. They share one store, so a new favourite appears in the panel immediately, including favourites added in another tab. The part sends no data anywhere.

```html
<kazoku-favourite-button favourite-id="wakusei:body:mars" kind="body" title="Mars" title-ja="火星" href="/planets.html?body=mars"></kazoku-favourite-button>

<kazoku-favourites store-key="wakusei:favourites"></kazoku-favourites>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/favourites/define";

  document.querySelector("kazoku-favourites").kindLabels = {
    body: { en: "Planets and moons", ja: "惑星と衛星" },
  };
</script>
```

## Ids

An id is stable and starts with the package name, as `package:kind:key`: `wakusei:body:mars`, `hoshi:star:HR2491`, `hoshi:constellation:Ori`, `chikyu:satellite:25544`. `favouriteId(pkg, kind, key)` builds one. The panel groups favourites by `kind`, or by the middle part of the id if `kind` is not set.

## The heart button

| Attribute | Effect |
|---|---|
| `favourite-id` | The id. Required |
| `title`, `title-ja` | The name in English and Japanese. Screen readers hear "Add Mars to favourites" or "Remove Mars from favourites" |
| `kind` | The group in the panel. Default: taken from the id |
| `href` | A link to the item. Default: the current page's address. Only http, https and relative addresses become links in the panel |
| `store-key` | The localStorage key, `kazoku-favourites` by default. A package can keep its own list |
| `lang`, `theme` | As for other parts; default: the page's |

The button has `aria-pressed`, is at least 44 px square on touch screens and 36 px with a mouse, and sends `kazoku-favouritechange` (`{ id, saved, reason }`, bubbling and composed). From script, use `toggle()` and `saved`.

## The panel

The panel lists favourites grouped by kind, newest first in each group. Search covers titles in both languages, kinds and notes. Each favourite has a linked title, the date it was added, a note and a remove button. Export downloads `kazoku-favourites.json`, and Import adds the favourites from such a file, including ones removed here. Remove all empties the list. Screen readers announce a short message after each action. `kindLabels` sets the headings; a kind without a label is shown as is.

## The store

`favouritesFor(key)` returns the store shared by the elements, and `createFavourites({ key, storage, now })` creates a separate one (tests can pass their own `storage`). The store saves the list in localStorage as versioned JSON, `{ "version": 1, "items": [...] }`. If the browser cannot save it, the list still works until the page is closed.

| Method | What it does |
|---|---|
| `list()`, `get(id)`, `has(id)`, `filter(query)` | The saved favourites, newest first |
| `add(input)`, `remove(id)`, `toggle(input)`, `setNote(id, note)`, `clear()` | Change the list. Adding an existing favourite keeps its date and note |
| `exportJson()`, `importJson(json, "merge" \| "replace")` | Export and import. `importJson` returns the number of favourites read, or 0 if the text is not a favourites file |
| `subscribe(listener)` | Called with `{ reason, id }` on every change |

## Syncing to an account

The page can supply its own sync. Without one, the store does not sync:

```ts
import { type Favourite, favouritesFor } from "@johnmorrisdotca/kazoku-ui/favourites";

const store = favouritesFor("spx:favourites");
let account: Favourite[] = []; // stands in for the page's own server
store.setSync({
  pull: async () => account,
  push: async (items) => { account = [...items]; },
});
console.log(await store.sync());
```

`sync()` pulls the remote list, merges it (the latest change to each id wins), saves the result and pushes it. A removed favourite stays in the pushed list, marked `removed`, so that another device does not add it back; `store.all()` returns this list. If `pull` or `push` fails, `sync()` rejects and the local list is unchanged.

Import `FavouriteButtonElement` and `FavouritesElement` from `favourites/element`, or call `defineFavourites` from `favourites/define`. The pure `favourites` entry can be imported on a server and exports the store, `favouriteId`, `parseFavourites`, `mergeFavourites`, `filterFavourites`, `groupByKind`, `safeLink`, `readFavourite`, `stringifyFavourites`, `visibleFavourites`, `titleIn`, `DEFAULT_STORE_KEY`, `FILE_VERSION`, `WORDS`, `TAG`, `BUTTON_TAG` and `EVENT`.

[Demo](https://johnmorrisdotca.github.io/kazoku-ui/favourites.html)
