---
title: Print layout
section: how-to
order: 21
description: "Printable sheets for any package: A4, US Letter, A3 and Tabloid pages with safe margins, a header, an info box and a footer with a QR code, posters tiled over several pages with cut marks, large type for children, and a Print / save PDF button that needs no PDF library."
---

The print module builds a printable sheet. Each page is exactly the size of the paper, with margins that are safe for home printers. A sheet has a header (brand, package, title and a "Name:" label with an underline), an info box, a footer (credits, version, date, the address as a QR code and as text, and the page number) and, for posters, tiling over several pages with cut marks. There are two type presets, `kid` (large and rounded) and `normal`. The module never draws your package's picture: your page puts its own picture (preferably SVG) into the sheet.

You pass in the brand text. The module prints no name of its own, so each package prints its own brand.

## Use it

```js no-check
import { buildSheet, printCss, printSheet } from "@johnmorrisdotca/kazoku-ui/print";

const style = document.createElement("style");
style.textContent = printCss({ page: "a4", type: "kid", language: "en" });
document.head.append(style);

const sheet = buildSheet({
  page: "a4",
  type: "kid",
  language: "en",
  brand: "Space Program X",
  packageName: "My planets",
  title: "The planets",
  info: { region: "The Solar System", season: "All year", level: "Grades 1 to 6", language: "English" },
  credits: "Pictures and facts: public domain.",
  version: "1.2.0",
  date: new Date(),
  address: "https://example.com/planets/",
  pages: [pictureForPageOne],
});
document.querySelector("#preview").append(sheet);
document.querySelector("#print").addEventListener("click", () => printSheet(sheet));
```

`buildSheet` returns one `.kazoku-sheet` element containing a `.kazoku-page` for each page. Each page is a box exactly the size of the paper, so the on-screen preview matches the printout. The sheet is built with DOM calls and `textContent`, so the strings you pass are never parsed as HTML.

## Page sizes

| Name | Size in millimetres (tall) |
|---|---|
| `a4` | 210 × 297 |
| `letter` (US Letter) | 215.9 × 279.4 |
| `a3` | 297 × 420 |
| `tabloid` (the US size closest to A3, 11 × 17 in) | 279.4 × 431.8 |

`PAGES` contains the sizes and `PAGE_NAMES` the names. `pageSize(page, orientation)` returns the whole page, and `printableSize(page, orientation, marginMm)` the area inside the margins. `orientation` is `"portrait"` (tall, the default) or `"landscape"` (wide).

## Margins

Home printers cannot print to the edge; most leave 3 to 6 mm blank. The default margin, `DEFAULT_MARGIN_MM`, is 12.7 mm (half an inch) on every side, and nothing important is placed closer to the edge. A `marginMm` below `MIN_MARGIN_MM` (8 mm) is raised to it. The page rule is `@page { size: ...; margin: 0 }`, and the margin is the page box's own padding, so Chrome, Safari and Firefox lay it out the same way.

`layoutOf(options)` turns any input into a complete layout, starting from `DEFAULT_LAYOUT`: an unknown paper size becomes A4, an unknown orientation portrait and an unknown type `kid`.

## The header, the info box and the footer

| Option | Where | What |
|---|---|---|
| `brand` | Header | The first line, such as the family's name. You pass it in; nothing is built in. |
| `packageName` | Header | The package's name, below the brand. |
| `title` | Header | The sheet's title, as an `h1`. |
| `nameBox` | Header | The "Name:" label and a line for the child to write on. On by default; `false` omits it. Despite its name it is a line, not a box; the option keeps its name for compatibility. |
| `info` | Below the header on page 1 | `region`, `flagSrc` and `flagAlt` (an image), `latitudeBand`, `season`, `level`, `language`, and `more` for your own boxes. Boxes without a value are omitted. |
| `credits`, `version`, `date` | Footer | The credits line, version and date. `isoDate` formats a `Date` as `YYYY-MM-DD`; a string is printed as is. |
| `address` | Footer | The address, as a QR code and as text below the credits. |
| `pages` | Body | One node per page. |
| `poster` | Body | A poster to tile, instead of `pages`. |
| `tileFooter` | Tile pages | `"none"` (the default), `"ends"` or `"all"`: the address as text and a small QR code in the bottom margin of a poster's tile pages (see below). |
| `pageNumber` | Footer, tile pages | Whether to print page numbers: `"always"` (the default), `"many"` or `"never"`. |
| `words` | | Replacement text for any label. |

Every page footer has a page number from `pageOf`: "Page 2 of 3" in English, "2 / 3 ページ" in Japanese. A one-page sheet, such as a certificate, does not need "Page 1 of 1": `pageNumber: "many"` prints numbers only when there is more than one page, and `"never"` never prints them. This applies to poster tile pages too.

## Type for children

`TYPE_PRESETS` contains two presets. They are set as CSS custom properties on the sheet (`--kz-name`, `--kz-body`, `--kz-line`), so your pictures can use them.

| | `kid` | `normal` |
|---|---|---|
| Title | 40 pt | 24 pt |
| Names (`.kazoku-name`) | 28 pt (never under 24) | 14 pt |
| Body | 18 pt | 11 pt |
| Fine print (credits, address) | 10 pt | 8 pt |
| Rules on the sheet (header rule, info box, Name line) | 1.2 mm | 0.4 mm |
| Font | Rounded system fonts, with Hiragino Maru Gothic for Japanese | The system font |

In the `kid` preset, lines are 1.2 mm thick: clear to a child without heavy black lines dominating the page (they were 3 mm up to 0.24.0). Keep your own lines about this thick; a child's page reads best with large type and light lines.

Japanese text in the info box wraps at spaces rather than between kana, so a single kana is never left alone on a line. Children's sheets also give each fact a wider column, so that a phrase fits on one line.

Give an element the class `kazoku-name` to set it in the preset's name size. To match the preset's line weight, draw your lines `var(--kz-line)` thick.

## Posters

```js
import { tilePoster } from "@johnmorrisdotca/kazoku-ui/print";

const plan = tilePoster({ widthMm: 400, heightMm: 300, page: "a4", overlapMm: 10 });
console.log(plan.pages, plan.columns, plan.rows);
// 6 3 2
```

```js no-check
const sheet = buildSheet({ page: "a4", title: "Big planet poster", poster: { content: posterSvg, widthMm: 400, heightMm: 300 } });
```

`tilePoster` calculates how many pages the poster needs and which part each page prints. Each page prints a window the size of the printable area. Consecutive windows are offset by the window size minus `overlapMm` (default 10 mm), so each page repeats exactly that much of the previous one. This strip is where the pages are glued: it is shaded, dashed and labelled "Glue strip" (のりしろ). The last column and row end at the poster's edge. A poster that fits in one window is a single page. A poster with zero size, or an overlap as large as the window, throws a `RangeError`.

Every tile page has cut marks (from `cutMarks(page, orientation, marginMm)`), one line at each corner of the window along each edge, pointing into the margin, and a line explaining how to cut and glue. The poster's `content` is copied once per page, so use SVG or HTML. A copied canvas comes out blank; draw it into an SVG `<image>` first.

Tile pages have no footer, only a margin, so the address and QR code are optional there. `tileFooter: "all"` (which needs `address`) puts them in the bottom margin of every tile, and `"ends"` only on the first and last. The code is 2 mm shorter than the margin (10.7 mm at the default margin) with a 1-module quiet zone, so it is small and scans only from close up. The cutting instructions on those tiles are set smaller to make room. The window size, and therefore the tiling, stays the same.

## Fit a picture to a page

```js
import { fitToPage } from "@johnmorrisdotca/kazoku-ui/print";

const fit = fitToPage({ page: "a3", widthMm: 1200, heightMm: 800 });
console.log(fit.orientation, fit.widthMm, fit.heightMm);
// landscape 394.6 263.067
```

`fitToPage({ page, widthMm, heightMm, orientation, marginMm })` scales a picture to the printable area of a paper size, keeping its aspect ratio. It returns the `orientation`, the scaled `widthMm` and `heightMm`, the `scale` (more than 1 for a picture smaller than the page), and `offsetXMm` and `offsetYMm`, which centre the picture in the printable area. The default `orientation`, `"auto"`, chooses the one that makes the picture larger (portrait if they are equal); `"portrait"` or `"landscape"` forces one. Pass the result to `buildSheet` to fit a poster on one page: `buildSheet({ page: "a3", orientation: fit.orientation, poster: { content, widthMm: fit.widthMm, heightMm: fit.heightMm } })`. A picture with zero size, or margins that leave no area, throws a `RangeError`.

## Size a picture to the page body

```js no-run
import { bodyRoom, buildSheet } from "@johnmorrisdotca/kazoku-ui/print";

const options = { page: "a4", title: "The planets", address: location.href };
const [first] = bodyRoom(options);
// Draw the picture first.widthMm wide and first.heightMm high, then:
const sheet = buildSheet({ ...options, pages: [picture] });
```

The body's size varies. The header grows when the title wraps (a long title, or a Japanese title of eight or more characters in the kid type), the footer grows when the address wraps, and page 1 has the info box. `bodyRoom(options)` takes the options you will pass to `buildSheet` (`page`, `orientation`, `marginMm`, `type`, `language`, `title`, `info`, `address` and so on), lays out an empty copy of the sheet off screen and returns the body's `widthMm` and `heightMm` for each entry in `pages` (one if there are none). It ignores the contents of `pages`. It needs a laid-out document, so call it in a browser, not on a server. A poster has no body, so it returns an empty list. Before a long title wraps, the Name line shrinks (down to 24 mm in the kid type and 20 mm in the normal type), so that it stays beside the title.

## The QR code

`qrMatrix(text)` is a QR code encoder written for this package, without dependencies. It uses byte mode (UTF-8), error correction level M and versions 1 to 20, so it holds up to `MAX_BYTES` (666) bytes, and chooses the mask with the standard's four penalty rules. It returns the modules as rows of booleans, where `true` is dark. `qrSvg(text, { quiet, dark, light })` returns an SVG string in module units, with a quiet zone of 4. Text that is too long throws a `RangeError`; `buildSheet` then prints the address as text only.

The encoder is tested against known results: the Reed-Solomon codewords of the standard's "HELLO WORLD" example, a complete 21 × 21 code, hashes of codes drawn by a reference encoder for versions 2 to 20 (and all eight masks), and a decoder, written for the test from the standard, that reads the format, removes the mask, checks every block's error correction and returns the text.

## Print / save PDF

```js no-check
import { openPrintView, printSheet } from "@johnmorrisdotca/kazoku-ui/print";

printSheet(sheet);                      // the print-only copy, then window.print()
const view = openPrintView(sheet);      // the copy alone, to drive the print yourself
view.close();
```

`printSheet` makes a print-only copy of the sheet as a child of `<body>` with the class `ROOT_CLASS` (`kazoku-print-root`), hidden on screen. It sets `ROOT_ATTRIBUTE` (`data-kazoku-print`) on `<html>`, which hides everything else on paper, calls `window.print()` and removes the copy on `afterprint`. The browser's print dialog can also save a PDF ("Save as PDF"), so no PDF library is needed. `openPrintView` creates the copy and page rules without printing, and its `close()` removes them. `layoutFromSheet` reads the layout back from the sheet's data attributes (`LAYOUT_ATTRIBUTES` lists them). `printCss(layout)` returns all the CSS: the page rule, the print-only rules and the sheet's styles.

## Words

`WORDS` has the labels in English and Japanese, with every key in both: the Name label, the info box labels, version, date, address, page number, glue strip, cutting instructions and button text (`wordsFor("ja").button` is "いんさつ / PDFで ほぞん"). The Japanese is simple and mostly in hiragana, for children. `languageOf("ja-JP")` is `"ja"`, and anything else is `"en"`. The module is safe to import on a server: it does not touch the DOM until `buildSheet`, `openPrintView` or `printSheet` is called.

## Testing

Unit tests cover the calculations (sizes, margins, tiling, cut marks and the QR code). The demo, `print.html`, is tested in Chromium and WebKit. In Chromium it is also printed to PDF with `page.pdf()` for A4, US Letter, A3 and Tabloid, and each PDF is checked for its paper size and page count (one page for the sheet, one per tile for the poster).

## At a glance

`buildSheet` makes a printable sheet. Pages are exactly the paper size (`a4`, `letter`, `a3`, `tabloid`, portrait or landscape) with margins that a home printer will not clip (12.7 mm). A sheet has a header (your brand text, the package, the title and a "Name:" label and line), an info box (region, flag, latitude band, season, level, language), a footer (credits, version, date, the address as a QR code and as text, and the page number), type for children (names at 28 pt, 1.2 mm lines) or normal type, and posters tiled over several pages with cut marks and glue strips. `printSheet` prints a print-only copy through the browser's own dialog, which can also save a PDF. The QR code comes from a small encoder in the package (byte mode, level M, versions 1 to 20), tested against known results and with a decoder.

```js no-check
import { buildSheet, printCss, printSheet, tilePoster } from "@johnmorrisdotca/kazoku-ui/print";

document.head.append(Object.assign(document.createElement("style"), { textContent: printCss({ page: "a4", type: "kid" }) }));
const sheet = buildSheet({ page: "a4", type: "kid", language: "en", brand: "Space Program X", packageName: "My planets", title: "The planets", address: "https://example.com/planets/", pages: [picture] });
document.querySelector("#preview").append(sheet);
document.querySelector("#print").addEventListener("click", () => printSheet(sheet));
console.log(tilePoster({ widthMm: 400, heightMm: 300, page: "a4" }).pages); // 6
```

See the sections above for every option and the demo's `print.html` for a sample sheet and a poster.
