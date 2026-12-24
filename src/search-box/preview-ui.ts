// The preview feature, in one module that the element loads with `import()` only when it first has a preview to show. A page without previews never loads the pane, the loader, the layout rules or
// their styles. The element keeps its own state (the rows, the active row and column) and gives this module a `host` to read and change it.
import { adoptStyles } from "../shared/adopt.ts";
import { createPreviewPane, type PreviewPane } from "./pane.ts";
import { actionsOf, type PlanLine, type SearchAction, type SearchGroup, type SearchPreview, type SearchPreviewSource } from "./model.ts";
import { createPreviewLoader, type PreviewLoader, type PreviewTarget } from "./preview.ts";
import { PREVIEW_STYLES } from "./preview-styles.ts";
import { previewView } from "./preview-view.ts";
import type { SearchBoxWords } from "./words.ts";

/**
 * The minimum popup width, in px, for the preview to sit beside the list. Below it, a Details button opens the preview as a sheet.
 *
 * @example
 * SIDE_MIN; // 540
 */
export const SIDE_MIN = 540;
/**
 * The width the popup grows to, if the page has room, to fit a second column.
 *
 * @example
 * SIDE_WIDTH; // 672
 */
export const SIDE_WIDTH = 672;
/**
 * The delay in ms between highlighting a row and requesting its preview.
 *
 * @example
 * DEFAULT_PREVIEW_DELAY; // 150
 */
export const DEFAULT_PREVIEW_DELAY = 150;
/** Where the preview goes. */
export type Layout = "side" | "sheet";

/** The parts of a row of the box's grid that the preview needs. */
export interface PreviewRow {
  line: Exclude<PlanLine, { type: "header" }>;
  actions: SearchAction[];
}

/** What the element provides so the preview can read and change its state. */
export interface PreviewHost {
  root: ShadowRoot;
  element: HTMLElement;
  words(): SearchBoxWords;
  lang(): string;
  groups(): readonly SearchGroup[];
  rows(): readonly PreviewRow[];
  /** The index of the active row (-1 for none) and the active column. */
  active(): number;
  /** Move the highlight to a row and column, and close any open "more" line. */
  setActive(index: number, col: number): void;
  /** Update the highlight. With `scroll` false the list does not scroll. */
  mark(scroll: boolean): void;
  activate(entry: PreviewRow, col: number): void;
  /** Measure the rows again (after a sheet closes and the list returns). */
  measure(): void;
  /** Draw the rows again, keeping the highlight. */
  redraw(): void;
  pressed(group: string, id: string, action: string): boolean | undefined;
  loadPreview(): SearchPreviewSource | undefined;
  delay(): number;
  say(text: string): void;
  input(): HTMLInputElement | null;
  focusInput(): void;
  nonce: string;
}

/**
 * The preview feature of one box: the pane, the loader, the layout (beside the list or a sheet), the sheet, the hover and the screen reader description. The element calls it only where previews matter.
 *
 * @example
 * // created by the box itself, the first time it has a preview to show
 * const control = createPreviewControl(host);
 */
export class PreviewControl {
  readonly pane: PreviewPane;
  readonly loader: PreviewLoader;
  /** True while previews are on for the drawn results: a row has one or the page set `loadPreview`, and `preview` is not `off`. */
  on = false;
  layout: Layout = "side";
  /** True while the sheet is open (narrow layout only). */
  sheet = false;
  /** True when each row has the Details action: in a narrow layout, and with touch. */
  info = false;
  readonly #host: PreviewHost;
  /** The width the popup is given to make room for the second column, or 0 for the box's own width. */
  #panelWidth = 0;
  #pointer = "";
  #cell: HTMLElement | undefined;
  /** The element the pane currently describes: a cell of the grid, or the input while the sheet is open. */
  #described: HTMLElement | undefined;

  constructor(host: PreviewHost) {
    this.#host = host;
    this.pane = createPreviewPane(host.element.ownerDocument, {
      action: (row, actionId) => {
        // return focus first: hiding a focused button would move focus out of the box, which closes the popup
        this.#refocus();
        const entry = host.rows().find((one) => one.line.type === "row" && one.line.group.id === row.group && one.line.row.id === row.id);
        if (entry) host.activate(entry, Math.max(0, entry.actions.findIndex((one) => one.id === actionId)));
      },
      back: () => {
        this.#refocus();
        this.closeSheet();
      },
    });
    this.loader = createPreviewLoader({
      fallback: () => host.loadPreview(),
      get debounceMs() {
        return host.delay();
      },
      staleMs: 300,
      cacheSize: 200,
      onShow: (target, preview, failed) => this.#show(target, preview, failed),
      onWait: () => this.pane.wait(),
      onStale: () => this.pane.stale(),
    });
    adoptStyles(host.root, PREVIEW_STYLES, host.nonce);
    host.root.querySelector(".panel")?.append(this.pane.el);
    this.pane.words(host.words());
  }

  /** Sets the preview state for a draw: whether it is on, where it goes and whether each row needs Details. Called at the start of each draw. */
  prepare(wanted: boolean): void {
    this.on = wanted;
    this.layout = wanted ? this.#layoutNow() : "side";
    if (!wanted) {
      // turned off: nothing waits for a preview and no sheet is open
      this.#panelWidth = 0;
      this.reset();
    }
    // only the narrow layout has a sheet
    if (this.layout === "side") this.sheet = false;
    this.info = wanted && (this.layout === "sheet" || this.#host.element.ownerDocument.defaultView?.matchMedia?.("(pointer: coarse)").matches === true);
  }

  /** Where the preview goes: beside the list if the popup is, or can be made, wide enough; otherwise in a sheet. Also calculates the width the popup is to grow to. */
  #layoutNow(): Layout {
    const element = this.#host.element;
    const doc = element.ownerDocument;
    const rect = element.getBoundingClientRect();
    const viewport = doc.documentElement.clientWidth || doc.defaultView?.innerWidth || 0;
    const room = viewport - rect.left - 8;
    const width = Math.max(rect.width, Math.min(SIDE_WIDTH, room));
    const side = rect.width > 0 && width >= SIDE_MIN;
    this.#panelWidth = side && width > rect.width + 1 ? Math.floor(width) : 0;
    return side ? "side" : "sheet";
  }

  /** Handles a change in the size of the box or window: the preview may gain or lose its column. The rows are redrawn only if the layout changes. */
  relayout(): void {
    if (!this.on) return;
    const before = this.layout;
    if (this.#layoutNow() !== before) {
      this.sheet = false;
      this.#host.redraw();
    } else this.apply(this.#host.rows().length > 0);
  }

  /** Show or hide the pane, and set the popup's attributes for the layout: a second column, a sheet, or neither. */
  apply(hasRows: boolean): void {
    const panel = this.#host.root.querySelector<HTMLElement>(".panel");
    if (!panel) return;
    const side = this.on && this.layout === "side";
    panel.toggleAttribute("data-pv", this.on);
    panel.setAttribute("data-layout", this.layout);
    panel.toggleAttribute("data-sheet", this.on && this.layout === "sheet" && this.sheet);
    // the popup is made wider than the box only to make room for the second column
    panel.style.width = side && this.#panelWidth > 0 ? `${this.#panelWidth}px` : "";
    panel.style.right = side && this.#panelWidth > 0 ? "auto" : "";
    this.pane.el.hidden = !(this.on && hasRows && (side || this.sheet));
    this.pane.sheet(this.layout === "sheet");
  }

  /** Returns to the pane's hint, cancels any request and closes the sheet. The cache is kept. */
  reset(): void {
    this.loader.cancel();
    this.pane.hint();
    this.sheet = false;
    this.#describe();
  }

  /** Call when the page's data or `loadPreview` changes: clears the cache and requests the highlighted row again. */
  clearAll(): void {
    this.loader.clear();
    this.pane.hint();
    this.follow();
  }

  /** Call when the highlight moves or the rows are redrawn. Requests the preview and updates what the pane describes. `cell` is the active grid cell, or undefined. */
  marked(cell: HTMLElement | undefined): void {
    this.#cell = cell;
    this.follow();
    this.#describe();
  }

  /** Requests the highlighted row's preview, once. In the sheet layout nothing is requested until the sheet is open. */
  follow(): void {
    if (!this.on || this.pane.el.hidden) return;
    const entry = this.#host.rows()[this.#host.active()];
    if (!entry || entry.line.type !== "row") return;
    const { group, row } = entry.line;
    this.loader.highlight(`${this.#host.lang()}\u0000${group.id}\u0000${row.id}`, row, group.id);
  }

  /** Shows a preview from the loader. The pane keeps its content until this is called for the next row. */
  #show(target: PreviewTarget, preview: SearchPreview | undefined, failed: boolean): void {
    const host = this.#host;
    const actions = actionsOf(target.row, host.words().open);
    const label = host.groups().find((one) => one.id === target.group)?.label ?? "";
    this.pane.show({ group: target.group, id: target.row.id }, previewView(target.row, label, preview), actions, (id) => host.pressed(target.group, target.row.id, id) ?? actions.find((one) => one.id === id)?.pressed);
    if (failed) this.pane.fail();
    this.#describe();
  }

  /**
   * Makes the pane the description of the active cell (or of the input while the sheet is open), but only while it shows the active row's preview. While a request is pending, or before the first answer, it still shows the previous
   * row, which a screen reader must not read as the active row's.
   */
  #describe(): void {
    const host = this.#host;
    const entry = host.rows()[host.active()];
    const line = entry?.line;
    const shown = this.pane.shown;
    const match = this.on && !this.pane.el.hidden && !this.pane.busy && line?.type === "row" && shown !== undefined && shown.group === line.group.id && shown.id === line.row.id;
    const target = this.sheet ? (host.input() ?? undefined) : this.#cell;
    const before = this.#described;
    if (before !== undefined && before !== target) this.#set(before, false);
    if (target !== undefined) this.#set(target, match);
    this.#described = target;
  }

  /** Adds or removes the pane's id in an element's description, keeping the element's own id (a disabled action's reason). */
  #set(el: HTMLElement, on: boolean): void {
    const ids = [el.dataset.why, on ? "pv" : undefined].filter((id): id is string => id !== undefined && id !== "").join(" ");
    if (ids === "") el.removeAttribute("aria-describedby");
    else el.setAttribute("aria-describedby", ids);
  }

  /** Handles the Details action. In a narrow popup it opens the sheet for the row. With a second column (touch on a wide popup) it highlights the row, which shows its preview. */
  openDetails(entry: PreviewRow, col: number): void {
    const host = this.#host;
    const i = host.rows().indexOf(entry);
    if (i < 0) return;
    if (this.layout === "sheet") {
      host.setActive(i, col);
      this.sheet = true;
      this.apply(true);
      if (entry.line.type === "row") host.say(`${host.words().preview}${host.words().join}${entry.line.row.label}`);
    } else host.setActive(i, 0);
    host.mark(true);
  }

  closeSheet(): void {
    if (!this.sheet) return;
    this.sheet = false;
    this.loader.cancel();
    this.apply(this.#host.rows().length > 0);
    this.#host.measure();
    this.#host.mark(true);
  }

  /** Highlights the row under the mouse, so the pane follows the pointer. Only pointer movement counts, not a list scrolling under a still pointer, and the highlight moves only when the row changes. */
  hover(event: PointerEvent): void {
    if (!this.on || this.layout === "sheet" || event.pointerType !== "mouse") return;
    const at = `${event.clientX},${event.clientY}`;
    if (at === this.#pointer) return;
    this.#pointer = at;
    const row = (event.target as Element | null)?.closest<HTMLElement>("[role=row][data-i]");
    const i = row ? Number(row.dataset.i) : -1;
    const entry = this.#host.rows()[i];
    if (!entry || entry.line.type !== "row" || i === this.#host.active()) return;
    this.#host.setActive(i, 0);
    this.#host.mark(false);
  }

  /** Returns focus to the box after a press in the pane (Back, an action), so focus is not left on a hidden button. */
  #refocus(): void {
    this.#host.focusInput();
  }
}

/**
 * Creates the preview feature for a box. The box calls this from `import("./preview-ui.ts")`, once.
 *
 * @example
 * const control = createPreviewControl(host);
 */
export function createPreviewControl(host: PreviewHost): PreviewControl {
  return new PreviewControl(host);
}
