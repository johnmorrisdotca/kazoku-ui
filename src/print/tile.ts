// Tiles a poster over several pages: the page count, each page's window on the poster and the cut marks. Pure: no DOM.
import { DEFAULT_MARGIN_MM, pageSize, printableSize, type Orientation, type PageName } from "./pages.ts";

export interface PosterOptions {
  /** The poster's size, in millimetres. */
  widthMm: number;
  heightMm: number;
  page: PageName;
  orientation?: Orientation;
  marginMm?: number;
  /** The overlap between neighbouring pages, so they can be glued together. 10 mm by default. */
  overlapMm?: number;
}

export interface Tile {
  /** 1 for the first page, row by row from the top left. */
  index: number;
  column: number;
  row: number;
  /** The position of this page's window on the poster, in millimetres from the top left. */
  xMm: number;
  yMm: number;
  /** The glue strips: how much of this page is repeated on the pages to the right and below (0 for the last column and row). */
  overlapRightMm: number;
  overlapBottomMm: number;
}

export interface PosterPlan {
  columns: number;
  rows: number;
  pages: number;
  /** The size of each page's window (the printable area): how much of the poster a page shows. */
  windowMm: { widthMm: number; heightMm: number };
  tiles: Tile[];
}

const round = (n: number): number => Math.round(n * 1000) / 1000;

/** The start of each window along one side. Each step is the window size minus the overlap, so every page repeats exactly the overlap of the previous one. The last window may extend past the poster's edge, where it is blank. */
function starts(length: number, window: number, overlap: number): number[] {
  if (length <= window) return [0];
  const step = window - overlap;
  const count = 1 + Math.ceil((length - window) / step - 1e-9);
  return Array.from({ length: count }, (_, i) => round(i * step));
}

/** Plans how many pages a poster needs and which part each page prints. Throws a RangeError if the poster has no size or the overlap is at least as large as a page's window. */
export function tilePoster(options: PosterOptions): PosterPlan {
  const { widthMm, heightMm, page, orientation = "portrait", marginMm = DEFAULT_MARGIN_MM, overlapMm = 10 } = options;
  if (!(widthMm > 0) || !(heightMm > 0)) throw new RangeError("A poster needs a width and a height above 0");
  const window = printableSize(page, orientation, marginMm);
  if (!(overlapMm >= 0) || overlapMm >= Math.min(window.widthMm, window.heightMm)) throw new RangeError("The overlap must be 0 or more and less than a page's printable area");
  const xs = starts(widthMm, window.widthMm, overlapMm);
  const ys = starts(heightMm, window.heightMm, overlapMm);
  const tiles: Tile[] = [];
  for (const [row, yMm] of ys.entries()) for (const [column, xMm] of xs.entries()) tiles.push({
    index: row * xs.length + column + 1,
    column,
    row,
    xMm,
    yMm,
    overlapRightMm: column < xs.length - 1 ? round(xMm + window.widthMm - xs[column + 1]) : 0,
    overlapBottomMm: row < ys.length - 1 ? round(yMm + window.heightMm - ys[row + 1]) : 0,
  });
  return { columns: xs.length, rows: ys.length, pages: tiles.length, windowMm: { widthMm: window.widthMm, heightMm: window.heightMm }, tiles };
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** The cut marks of one page, in millimetres from the page's top left: at each corner of the printable window, a line along each edge, extending into the margin and `gapMm` away from the window. */
export function cutMarks(page: PageName, orientation: Orientation = "portrait", marginMm: number = DEFAULT_MARGIN_MM, lengthMm = 6, gapMm = 1.5): Segment[] {
  const size = pageSize(page, orientation);
  const left = marginMm, top = marginMm, right = size.widthMm - marginMm, bottom = size.heightMm - marginMm;
  const out: Segment[] = [];
  for (const [x, y, dx, dy] of [[left, top, -1, -1], [right, top, 1, -1], [left, bottom, -1, 1], [right, bottom, 1, 1]] as const) {
    out.push({ x1: x + dx * gapMm, y1: y, x2: x + dx * (gapMm + lengthMm), y2: y });
    out.push({ x1: x, y1: y + dy * gapMm, x2: x, y2: y + dy * (gapMm + lengthMm) });
  }
  return out;
}
