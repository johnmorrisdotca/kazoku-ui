---
title: Favourites
section: how-to
order: 31
description: A heart button for any item and a My favourites panel, stored on the device, with export, import and an optional sync to an account.
---

`<kazoku-favourite-button>` is the heart on an item, and `<kazoku-favourites>` is the "My favourites" panel. Both use the same store, so a new favourite appears in the panel immediately, also from another tab. The part does not send any data.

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

An id is stable and starts with the package, `package:kind:key`: `wakusei:body:mars`, `hoshi:star:HR2491`, `hoshi:constellation:Ori`, `chikyu:satellite:25544`. `favouriteId(pkg, kind, key)` builds one. The panel groups the favourites by `kind`, or by the middle part of the id if `kind` is not set.

## The heart

| Attribute | Effect |
|---|---|
| `favourite-id` | The id. Required |
| `title`, `title-ja` | The name, in English and Japanese. The button's label for screen readers is "Add Mars to favourites" or "Remove Mars from favourites" |
| `kind` | The group in the panel. By default from the id |
| `href` | The link to the item. By default the page's own address. Only http, https and relative addresses become a link in the panel |
| `store-key` | The localStorage key. `kazoku-favourites` by default; a package can have its own list |
| `lang`, `theme` | As for the other parts: by default from the page |

The button is `aria-pressed`, at least 44 px square for touch and 36 px with a mouse, and sends `kazoku-favouritechange` (`{ id, saved, reason }`, bubbling and composed). `toggle()` and `saved` do the same from script.

## The panel

The panel lists the favourites in groups by kind, with the newest first in each group. The search covers titles in both languages, kinds and notes. Each favourite has its title as a link, the date it was added, a note and a remove button. Export downloads `kazoku-favourites.json`. Import adds the favourites of such a file, including any that were removed here. Remove all empties the list. After each action, screen readers read a short message. `kindLabels` sets the headings; a kind without a label is shown as it is.

## The store

`favouritesFor(key)` returns the store that the elements share, and `createFavourites({ key, storage, now })` creates a separate one (a test can pass its own `storage`). The store saves the list as versioned JSON, `{ "version": 1, "items": [...] }`, in localStorage. If the browser cannot save it, the list still works until the page is closed.

| Method | |
|---|---|
| `list()`, `get(id)`, `has(id)`, `filter(query)` | The saved favourites, newest first |
| `add(input)`, `remove(id)`, `toggle(input)`, `setNote(id, note)`, `clear()` | Changes. Adding an existing favourite keeps its date and note |
| `exportJson()`, `importJson(json, "merge" \| "replace")` | The file. `importJson` returns the number of favourites read, and 0 for text that is not a favourites file |
| `subscribe(listener)` | Called on every change with `{ reason, id }` |

## Syncing to an account

The page can provide its own sync. Without one, the store does not sync:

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

`sync()` pulls the list, merges it (the latest change of each id is used), saves the result and pushes it. A removed favourite is still in the pushed list, marked `removed`, so that another device does not add it again; `store.all()` returns that list. If `pull` or `push` fails, `sync()` rejects and the list does not change.

Import `FavouriteButtonElement` and `FavouritesElement` from `favourites/element`, or use `defineFavourites` from `favourites/define`. The pure `favourites` entry exports the store, `favouriteId`, `parseFavourites`, `mergeFavourites`, `filterFavourites`, `groupByKind`, `safeLink`, `readFavourite`, `stringifyFavourites`, `visibleFavourites`, `titleIn`, `DEFAULT_STORE_KEY`, `FILE_VERSION`, `WORDS`, `TAG`, `BUTTON_TAG` and `EVENT`, and can be imported on a server.

[Demo](https://johnmorrisdotca.github.io/kazoku-ui/favourites.html)
