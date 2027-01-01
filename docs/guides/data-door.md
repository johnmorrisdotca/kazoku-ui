---
title: The data door
section: how-to
order: 25
description: How a package accepts external data (more stars, objects, maps, small bodies) as a source with its own licence and credit, and the four functions every package uses to validate a source, write its credit, read its records and load its tiles within a memory budget.
---

A package does the drawing, and the caller supplies the data. External data reaches a package as a **source**: a small typed object that includes its own licence and credit, so that a page can always show whose data is on screen. Without a source, a package draws only its own bundled data.

The data door is a single file, [`templates/data-door.ts`](../../templates/data-door.ts), containing types and four small functions, with no DOM or three.js. A package that accepts external data copies it **unchanged** to `src/data-door.ts`; if the copy differs, `scripts/check-standard.mjs` fails in `pnpm check`. It is copied rather than imported so that packages need no runtime dependency.

## Two kinds of source

A **records** source is a list that fits in memory (at most 200,000 records). It is read once, when the source is added, and then frozen. A **tiles** source is data divided by place and level of detail, loaded only for what the view shows. `need(place, detail)` returns the tile keys (it is pure and fetches nothing), `load(key, signal)` fetches one tile and `bytes(tile)` returns its size in memory. Each package defines its own place and detail types, except for maps (a sky image, a planet's surface, the Earth's day image), where every package uses the same ones: `MapPlace` in degrees, the number of pixels around the whole circumference as the detail, and an `ImageTile`.

Every source describes itself in `info`: an `id` (lowercase letters, digits and hyphens, unique within a view), a `name` and `credit` in English and Japanese, the `licence` (name and link, with `nonCommercial` or `shareAlike` if it has that condition), the source's own page and the date it was retrieved.

```ts no-run
import type { RecordSource } from "../templates/data-door.ts";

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

- **`validateSource(source, taken)`** throws a `TypeError` for an empty credit (in either language), a licence without a name or link, an invalid id, an id already in `taken`, a missing date or page, or a missing function. A view calls it in `addSource`, so an invalid source is rejected immediately, not at the first draw.
- **`creditLine(credits, language)`** writes the credit line for what the view drew, such as "Yale Bright Star Catalogue (Public domain); UCAC4 (CC0 1.0)."
  - The package's own sources come first.
  - The licence name is always included, with "non-commercial" or "share-alike" if the licence has that condition, so a page always shows the terms of the data it uses.
  - In Japanese, the licence is in （） and the credits are separated by ／. The licence's Japanese name is its `nameJa`, if set (`{ name: "UCAC4 terms of use", nameJa: "UCAC4の利用条件", url }`).
  - Two names are translated: "Public domain" is パブリックドメイン, and "Published for use with credit" is 出典を示せば利用可. Other names are shown as written, because an identifier such as "CC BY 4.0" is the same in both languages.
- **`loadRecords(source, signal, finite)`** reads a record list once and never throws. It freezes the list, rejects a list of more than 200,000 records (larger data must use tiles), and skips and counts any record for which a number returned by `finite` is `NaN` or infinite. If the source throws or rejects, the status is `failed`; if the read is aborted, it is `aborted`.
- **`createTileStore(options)`** loads tiles by key within a single memory budget. The default is 48 MB shared by all sources, and an image counts as 4/3 of its size, to allow for mipmaps.
  - At most 6 loads per source run at once. Loading starts only when the set of keys changes. A failed tile is retried at the next change, not on a timer. To retry missing tiles with the same keys, pass `again`.
  - The least recently used tiles are removed first, but never a tile the view needs. A tile that still does not fit is not stored and is counted in `refused`, so the budget is never exceeded. The `maxTiles` option also limits the number of tiles.
  - A tile that fails to load, is empty or reports a size that is not a number is counted in `failed` and is not stored or drawn.
  - `drop(id)` aborts a source's loads and frees its tiles.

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

Every view has `sources` (a property rather than an attribute, because data is not text) and `addSource(source)`, which returns a `remove()` function. To turn a source off, use `remove()`, `removeSource(id)` or `enableSource(id, false)`; `data="own"` turns off all external sources. This aborts the source's loads, frees its tiles, redraws the view and removes its credit. `view.credits()` lists the sources that drew at least one mark or tile in the last frame, the package's own first. When that list changes, the view fires an event with `{ credits }`.

A package's own data is also a source, so the same code writes credits for both. The licences of a package's bundled sources must allow redistribution (a test fails if one is non-commercial or share-alike). A caller's source may be either, and the credit line says so.

## Adding it to a package

1. Copy the template: `cp ../kazoku-ui/templates/data-door.ts src/data-door.ts`.
2. Run `pnpm check`. The standard check (`data-door` in the list) compares the copy with the template's recorded hash.
3. Add the tests that every package needs:
   - without a source, the drawing is unchanged;
   - a test source adds to the drawing, with its credit in English and Japanese;
   - turning it off restores the original picture and frees the memory;
   - invalid input is rejected or counted, and not drawn;
   - nothing is requested while the view is unchanged;
   - memory stays within the budget;
   - the licences of bundled sources allow redistribution;
   - the copy is identical to the template.

```sh
cp ../kazoku-ui/templates/data-door.ts src/data-door.ts
pnpm check
```

To change the template, edit it in this repository and update its hash in `templates/check-standard.mjs` (a kazoku-ui test compares them). Then update the copy in every package.
