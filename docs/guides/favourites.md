---
title: Favourites
section: how-to
order: 31
description: A heart button for anything, and a My favourites panel, kept on the device first, with export, import and a place for the page to sync to an account.
---

One part gives every package the same way to keep things: `<kazoku-favourite-button>` is the heart on an item, and `<kazoku-favourites>` is the "My favourites" panel. Both read and write one store, so a heart pressed anywhere on the page shows in the panel at once, and a change made in another tab arrives too. The part never sends anything anywhere itself.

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

An id is stable and namespaced by the package, `package:kind:key`: `wakusei:body:mars`, `hoshi:star:HR2491`, `hoshi:constellation:Ori`, `chikyu:satellite:25544`. `favouriteId(pkg, kind, key)` builds one. The middle part is the kind the panel groups by, and it is the kind when `kind` is left out.

## The heart

| Attribute | Effect |
|---|---|
| `favourite-id` | The id. Required |
| `title`, `title-ja` | The name, in English and Japanese. The button's name for a screen reader says what it does with it: "Add Mars to favourites", "Remove Mars from favourites" |
| `kind` | The group it is listed under. From the id when left out |
| `href` | Where the favourite opens: the link back to the right view. The page's own address when left out. Only http, https and relative addresses make a link in the panel |
| `store-key` | The localStorage key. `kazoku-favourites` when left out; a package may keep a list of its own |
| `lang`, `theme` | As for the other parts: from the page when left out |

The button is `aria-pressed`, at least 44 px square for a finger and 36 px with a mouse, and sends `kazoku-favouritechange` (`{ id, saved, reason }`, bubbling and composed). `toggle()` and `saved` do the same from script.

## The panel

The panel lists the favourites in groups by kind, newest first in each, with a search over titles in both languages, kinds and notes; for each one the title as a link, the date it was added, a note and a remove button. Export downloads `kazoku-favourites.json`, Import reads one back (what the file holds is added, and what was removed here comes back), and Remove all empties the list. A short message after each is read out by a screen reader. `kindLabels` gives the headings; a kind with no label is shown as written.

## The store

`favouritesFor(key)` is the store the elements share, and `createFavourites({ key, storage, now })` makes one of its own (a test passes a `storage`). It keeps the list as versioned JSON, `{ "version": 1, "items": [...] }`, in localStorage, and a browser that keeps nothing still works for the visit.

| Method | |
|---|---|
| `list()`, `get(id)`, `has(id)`, `filter(query)` | What is saved, newest first |
| `add(input)`, `remove(id)`, `toggle(input)`, `setNote(id, note)`, `clear()` | Changes. Adding one that is there keeps its date and note |
| `exportJson()`, `importJson(json, "merge" \| "replace")` | The file. `importJson` returns how many it read, and 0 for text that is not a favourites file |
| `subscribe(listener)` | Hears every change: `{ reason, id }` |

## Syncing to an account

The store has a place for the page to say how, and does nothing until it is told:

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

`sync()` pulls, merges by the later change of each id, keeps the result and pushes it. A removed favourite stays in what is pushed, marked `removed`, so a removal on one device is not undone by another that still has it; `store.all()` is that list. If the adapter fails, `sync()` rejects and the list is as it was.

Import `FavouriteButtonElement` and `FavouritesElement` from `favourites/element`, or use `defineFavourites` from `favourites/define`. The pure `favourites` entry exports the store, `favouriteId`, `parseFavourites`, `mergeFavourites`, `filterFavourites`, `groupByKind`, `safeLink`, `readFavourite`, `stringifyFavourites`, `visibleFavourites`, `titleIn`, `DEFAULT_STORE_KEY`, `FILE_VERSION`, `WORDS`, `TAG`, `BUTTON_TAG` and `EVENT`, and imports on a server.

[Demo](https://johnmorrisdotca.github.io/kazoku-ui/favourites.html)
