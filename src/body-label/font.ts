// The family's font for a name on a globe, Microma JP: Michroma by Vernon Adams (Copyright 2011 The Michroma Project Authors) with kana adapted from M PLUS 2 (Copyright 2021
// The M+ FONTS Project Authors), SIL Open Font License 1.1; both notices are in fonts/ beside the font. The file is fetched only when a page calls `loadBodyLabelFont`, so a page that brings its own font pays nothing for it.
import { BODY_LABEL_FONT } from "./label.ts";

/** The font file's size in bytes, for a page that weighs what it loads. */
export const BODY_LABEL_FONT_BYTES = 46_360;

/**
 * Load Microma JP into the page (once; again does nothing) and resolve its family name, for `createBodyLabel`'s `font`. Give `url` to load it from your own copy.
 *
 * @example
 * ```ts
 * import { loadBodyLabelFont } from "@johnmorrisdotca/kazoku-ui/body-label";
 *
 * const family = await loadBodyLabelFont(); // "Microma JP"
 * ```
 */
export async function loadBodyLabelFont(url: string | URL = new URL("./fonts/MicromaJP-Regular.woff2", import.meta.url)): Promise<string> {
  if (typeof document === "undefined" || typeof FontFace === "undefined") return BODY_LABEL_FONT;
  const fonts = document.fonts;
  if ([...fonts].some((face) => face.family.replace(/["']/g, "") === BODY_LABEL_FONT && face.status === "loaded")) return BODY_LABEL_FONT;
  const face = new FontFace(BODY_LABEL_FONT, `url(${JSON.stringify(String(url))})`);
  await face.load();
  fonts.add(face);
  return BODY_LABEL_FONT;
}
