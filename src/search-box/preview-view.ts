// Validates a page's preview so it is safe to cache and draw. Nothing here touches the DOM, so it can be imported on a server. A preview comes from the page's code or the network, so its shape is not assumed:
// values of the wrong type are left out, text is cut to a length that fits the pane, and nothing here throws.
import { isSafeImageUrl, rowIconSpec, type RowIconSpec } from "./icons.ts";
import type { SearchFact, SearchPreview, SearchRow } from "./model.ts";

/**
 * The most facts a preview shows.
 *
 * @example
 * sanitizePreview({ facts: Array.from({ length: 20 }, (_, i) => ({ label: `L${i}`, value: "v" })) })?.facts?.length; // MAX_FACTS (8)
 */
export const MAX_FACTS = 8;
/**
 * The most characters kept of a preview's title.
 *
 * @example
 * [...(sanitizePreview({ title: "t".repeat(500) })?.title ?? "")].length; // MAX_TITLE (160)
 */
export const MAX_TITLE = 160;
/**
 * The most characters kept of a preview's kind.
 *
 * @example
 * [...(sanitizePreview({ kind: "k".repeat(500) })?.kind ?? "")].length; // MAX_KIND (80)
 */
export const MAX_KIND = 80;
/**
 * The most characters kept of a fact's label.
 *
 * @example
 * sanitizePreview({ facts: [{ label: "l".repeat(500), value: "v" }] })?.facts?.[0]?.label.length; // MAX_FACT_LABEL (60)
 */
export const MAX_FACT_LABEL = 60;
/**
 * The most characters kept of a fact's value.
 *
 * @example
 * sanitizePreview({ facts: [{ label: "l", value: "v".repeat(500) }] })?.facts?.[0]?.value.length; // MAX_FACT_VALUE (240)
 */
export const MAX_FACT_VALUE = 240;
/**
 * The most characters kept of a picture's description.
 *
 * @example
 * sanitizePreview({ pictureAlt: "p".repeat(500) })?.pictureAlt?.length; // MAX_PICTURE_ALT (240)
 */
export const MAX_PICTURE_ALT = 240;

/** A preview as the pane draws it: every part checked, with the row's name, kind and icon filled in where the preview has none. */
export interface PreviewView {
  title: string;
  kind: string;
  facts: SearchFact[];
  picture?: string;
  pictureAlt: string;
  element?: Node;
  icon?: RowIconSpec;
}

const text = (value: unknown, max: number): string => (typeof value === "string" ? [...value.trim()].slice(0, max).join("") : "");

/**
 * Returns a validated copy of a page's preview, or `undefined` if it is not an object. Text is trimmed and cut (`MAX_TITLE`, `MAX_KIND`, `MAX_FACT_LABEL`, `MAX_FACT_VALUE`, `MAX_PICTURE_ALT`). It drops `facts` that is not an array,
 * any fact without a text label and value, and a picture with an unsafe URL. It keeps at most `MAX_FACTS` facts, and `element` only if it is an object. It never throws, so a bad answer just gives a sparse preview. The loader caches this form.
 *
 * @example
 * sanitizePreview({ facts: 5, title: "Mars" }); // { title: "Mars" }
 * sanitizePreview("nonsense"); // undefined
 */
export function sanitizePreview(preview: unknown): SearchPreview | undefined {
  if (typeof preview !== "object" || preview === null) return undefined;
  const raw = preview as Record<string, unknown>;
  const clean: SearchPreview = {};
  const title = text(raw.title, MAX_TITLE);
  if (title !== "") clean.title = title;
  const kind = text(raw.kind, MAX_KIND);
  if (kind !== "") clean.kind = kind;
  if (Array.isArray(raw.facts)) {
    const facts: SearchFact[] = [];
    for (const fact of raw.facts as unknown[]) {
      if (facts.length >= MAX_FACTS) break;
      if (typeof fact !== "object" || fact === null) continue;
      const label = text((fact as Record<string, unknown>).label, MAX_FACT_LABEL);
      const value = text((fact as Record<string, unknown>).value, MAX_FACT_VALUE);
      if (label !== "" && value !== "") facts.push({ label, value });
    }
    clean.facts = facts;
  }
  if (typeof raw.picture === "string" && isSafeImageUrl(raw.picture)) clean.picture = raw.picture;
  const alt = text(raw.pictureAlt, MAX_PICTURE_ALT);
  if (alt !== "") clean.pictureAlt = alt;
  if (typeof raw.element === "object" && raw.element !== null) clean.element = raw.element as Node;
  return clean;
}

/**
 * A row's preview as the pane draws it. The title and the kind come from the row and its group unless the preview has its own, and the row's icon is checked here. `preview` may be `undefined` or anything the page's code
 * returned (see `sanitizePreview`). An invalid value gives just the row's name, kind and icon.
 *
 * @example
 * previewView({ id: "mars", label: "Mars" }, "Planets", { facts: [{ label: "Moons", value: "2" }] }).facts; // [{ label: "Moons", value: "2" }]
 * previewView({ id: "mars", label: "Mars" }, "Planets", undefined).kind; // "Planets"
 */
export function previewView(row: SearchRow, groupLabel: string, preview: SearchPreview | undefined): PreviewView {
  const clean = sanitizePreview(preview);
  const view: PreviewView = { title: clean?.title ?? row.label, kind: clean?.kind ?? groupLabel, facts: [...(clean?.facts ?? [])], pictureAlt: clean?.pictureAlt ?? "" };
  if (clean?.picture !== undefined) view.picture = clean.picture;
  if (clean?.element !== undefined) view.element = clean.element;
  const icon = rowIconSpec(row.icon);
  if (icon !== undefined) view.icon = icon;
  return view;
}
