// The family's font for a name on a globe, Microma JP: Michroma by Vernon Adams (Copyright 2011 The Michroma Project Authors) with kana adapted from M PLUS 2 (Copyright 2021
// The M+ FONTS Project Authors), SIL Open Font License 1.1; both notices are in fonts/ beside the font. The file is fetched only when a page calls `loadBodyLabelFont`, so a page with its own font does not download it.
import { BODY_LABEL_FONT } from "./label.ts";

/** The font file's size in bytes, for a page that tracks how much it loads. */
export const BODY_LABEL_FONT_BYTES = 46_360;

/**
 * Loads Microma JP into the page and resolves to its family name, for `createBodyLabel`'s `font`. Later calls do not load it again. Pass `url` to load your own copy.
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
