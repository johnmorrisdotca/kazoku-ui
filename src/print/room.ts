// How big each page's body is, in millimetres, for a sheet with these options: so a package can draw its picture to fit before it builds the sheet.
// The header grows with a long title and the footer with a long address, so the size is measured on a copy laid out out of sight, not worked out.
import { layoutOf, type PageSize } from "./pages.ts";
import { printCss } from "./css.ts";
import { buildSheet, type SheetOptions } from "./sheet.ts";

const MM_PER_PX = 25.4 / 96;

/**
 * The width and height of `.kazoku-body` on each page `buildSheet(options)` would make (one for each of `options.pages`, or one), as the browser lays them out. The first page is shorter than the
 * rest when it has an info box. `options.pages` are not used: each page is measured empty, so draw nothing before this. Poster sheets have no body and give an empty list. Needs a document that is laid out.
 */
export function bodyRoom(options: SheetOptions, doc: Document = document): PageSize[] {
  if (options.poster) return [];
  const placeholders = (options.pages?.length ? options.pages : [undefined]).map(() => doc.createElement("div"));
  const sheet = buildSheet({ ...options, pages: placeholders }, doc);
  const style = doc.createElement("style");
  style.textContent = printCss(layoutOf(options));
  const holder = doc.createElement("div");
  holder.setAttribute("aria-hidden", "true");
  holder.style.cssText = "position: fixed; left: -100000px; top: 0; visibility: hidden; pointer-events: none;";
  holder.append(style, sheet);
  doc.body.append(holder);
  try {
    return [...sheet.querySelectorAll(".kazoku-body")].map((body) => {
      const box = body.getBoundingClientRect();
      return { widthMm: Math.round(box.width * MM_PER_PX * 100) / 100, heightMm: Math.round(box.height * MM_PER_PX * 100) / 100 };
    });
  } finally {
    holder.remove();
  }
}
