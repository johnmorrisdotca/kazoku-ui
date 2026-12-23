---
title: The data door
section: how-to
order: 25
description: How a package accepts outside data (more stars, objects, maps, small bodies) as a source with its own licence and credit, and the four small functions that every package uses to validate a source, write its credit, read its records and load its tiles within a memory budget.
---

A package draws, and the caller supplies the data. Outside data enters a package as a **source**: a small typed object that includes its own licence and credit. A page can then always show whose data is on the screen. Without a source, a package draws its own bundled data only.

The data door is one file, [`templates/data-door.ts`](../../templates/data-door.ts). It has types and four small functions, and does not use the DOM or three.js. A package that accepts outside data copies it **unchanged** to `src/data-door.ts`. If the copy differs, `scripts/check-standard.mjs` fails in `pnpm check`. It is a copy and not an import, so that a package needs no runtime dependency for it.

## Two kinds of source

A **records** source is a list that fits in memory: at most 200,000 records, read once when the source is added, then frozen. A **tiles** source is data divided by place and by detail, and loaded only for what the view shows: `need(place, detail)` returns the tile keys (a pure function, which fetches nothing), `load(key, signal)` fetches one tile, and `bytes(tile)` returns its size in memory. Place and detail are the package's own types. For maps (a sky picture, a planet's surface, the Earth's day picture) every package uses the same types: `MapPlace` in degrees, the number of pixels around the whole circumference as the detail, and an `ImageTile`.

Every source describes itself in `info`: an `id` (lower-case letters, digits and hyphens, unique in a view), a `name` and a `credit` in English and Japanese, the `licence` (a name and a link, with `nonCommercial` or `shareAlike` if it has that term), the source's own page and the day it was retrieved.

```ts
import type { RecordSource } from "./data-door.ts";

const mine: RecordSource<{ ra: number; dec: number; mag: number }> = {
  kind: "records",
  info: {
    id: "my-catalogue",
    name: { en: "My catalogue", ja: "私のカタログ" },
    credit: { en: "My catalogue, A. Person (2026)", ja: "私のカタログ（A. Person、2026年）" },
    licence: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    url: "https://example.org/my-catalogue",
    retrieved: "2026-11-10",
  },
  records: () => fetch("/my-catalogue.json").then((response) => response.json()),
};
```

## The four functions

- **`validateSource(source, taken)`** throws a `TypeError` for an empty credit (in either language), a licence with no name or no link, a bad id, an id already in `taken`, a missing day or page, or a missing function. A view calls it in `addSource`, so an invalid source is rejected immediately and not at the first draw.
- **`creditLine(credits, language)`** writes the credit line for what the view drew: "Yale Bright Star Catalogue (Public domain); UCAC4 (CC0 1.0)." The package's own sources come first. It always includes the licence name, and "non-commercial" or "share-alike" if the licence has that term, so a page always shows the terms of the data it uses. In Japanese, the licence is in （）and the credits are joined with ／. The licence's Japanese name is its `nameJa`, if set (`{ name: "UCAC4 terms of use", nameJa: "UCAC4の利用条件", url }`). Two phrases are translated: "Public domain" is パブリックドメイン, and "Published for use with credit" is 出典を示せば利用可. Any other name is shown as it is: an identifier such as "CC BY 4.0" is the same in both languages.
- **`loadRecords(source, signal, finite)`** reads a record list once and never throws. It freezes the list, rejects a list of more than 200,000 records (larger data must be tiles), and skips and counts a record if any number that `finite` returns is `NaN` or infinite. If the source throws or rejects, the status is `failed`; if the read is aborted, it is `aborted`.
- **`createTileStore(options)`** loads tiles by key within one byte budget. The default is 48 MB for all sources together, and a picture is counted with its mipmaps, as 4/3 of its bytes.
  - At most 6 loads run at once for each source. Loads start only when the keys change. A tile that failed is tried again at the next change, not on a timer. To load the missing tiles again with the same keys, pass `again`.
  - The least recently used tiles are removed first, but never a tile that the view needs. A tile that still does not fit is not stored, and `refused` counts it, so the stored bytes never exceed the budget. The `maxTiles` option also limits the number of tiles.
  - If loading a tile fails, or the tile is empty or has a size that is not a number, `failed` counts it, and it is not stored or drawn.
  - `drop(id)` aborts the source's loads and frees its tiles.

```ts no-check
import { createTileStore, creditLine, validateSource } from "./data-door.ts";

const store = createTileStore<Tile>({ onChange: draw });
const sources: StarSource[] = [];

function addSource(source: StarSource): () => void {
  validateSource(source, sources.map((one) => one.info.id)); // throws at once
  sources.push(source);
  draw();
  return () => {
    sources.splice(sources.indexOf(source), 1);
    store.drop(source.info.id); // aborts its loads, frees its tiles
    draw();
  };
}

function draw(): void {
  for (const source of sources) {
    const held = store.want(source, source.need(place, detail)); // draws what is held; the rest arrives through onChange
    // draw `held`, skipping and counting any non-finite number in a tile
  }
  footer.textContent = creditLine(creditsOfLastFrame(), language);
}
```

## Sources in a view

Every view has `sources` (a property, not an attribute, because data is not text) and `addSource(source)`, which returns a `remove()`. To turn a source off, use `remove()`, `removeSource(id)` or `enableSource(id, false)`; `data="own"` turns off every outside source. This aborts the source's loads, frees its tiles, redraws the view and removes its credit. `view.credits()` lists the sources with at least one mark or tile in the last drawn frame, the package's own first. When that list changes, the view fires an event with `{ credits }`.

A package's own data is also a source, so the same code writes the credit line for both. The licences of a package's bundled sources must allow redistribution: a test fails if one is non-commercial or share-alike. A caller's source may be either, and the credit line shows it.

## Adding it to a package

1. Copy the template: `cp ../kazoku-ui/templates/data-door.ts src/data-door.ts`.
2. Run `pnpm check`. The standard check (`data-door` in the list) compares the copy with the template's recorded hash.
3. Add the tests that every package needs:
   - without a source, the drawing is the same as before;
   - a test source draws more, with its credit in English and Japanese;
   - turning it off restores the first picture and frees the memory;
   - invalid input is rejected or counted, and not drawn;
   - nothing is requested while the view does not change;
   - memory stays within the budget;
   - the licences of the bundled sources allow redistribution;
   - the copy is the same as the template.

```sh
cp ../kazoku-ui/templates/data-door.ts src/data-door.ts
pnpm check
```

To change the template, change it in this repository and update its hash in `templates/check-standard.mjs` (a kazoku-ui test compares the two). Then update the copy in every package.
