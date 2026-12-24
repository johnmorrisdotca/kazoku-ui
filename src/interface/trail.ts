// The top bar's trail ("Solar system / Jupiter 木星"), with no DOM.
import type { Bilingual } from "./card.ts";

/** One step of the trail to the current page. A string is shown as is; an English and Japanese pair is shown side by side. Every step but the last can be a link. */
export interface TrailItem {
  label: string | Bilingual;
  href?: string;
}

/** One of the top bar's section links (such as Now, Universe or Atlas). The current one is marked. */
export interface SectionLink {
  label: string;
  href: string;
  current?: boolean;
}

/** The trail as plain text, for a title or a test: "Solar system / Jupiter 木星". */
export function trailText(items: readonly TrailItem[]): string {
  return items.map((item) => (typeof item.label === "string" ? item.label : item.label.ja !== "" && item.label.ja !== item.label.en ? `${item.label.en} ${item.label.ja}` : item.label.en)).join(" / ");
}
