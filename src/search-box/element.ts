// <kazoku-search-box>: one box that searches many kinds of thing at once. The page's `source` returns results in groups. The box draws a few rows of each, has a row of chips to narrow to one kind,
// and allows up to three actions on each row. It has no data of its own and never fetches: it calls the source, ignores all but the newest answer, and reports what the user picks. A row may have
// an icon and a preview. The highlighted row's preview is shown beside the list on a wide screen or in a sheet on a narrow one, and is requested only when the row is highlighted.
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage, type Language } from "../shared/language.ts";
import { watchScheme } from "../shared/scheme.ts";
import { buildBox } from "./build.ts";
import { chordMatches, chordsOf, editable, type Chord } from "./chords.ts";
import { EVENT, TAG } from "./names.ts";
import { actionsFit, actionsOf, announcement, chipsOf, isActionEnabled, planLines, PREVIEW_ACTION_ID, stepIndex, toggleAnnouncement, type PlanLine, type SearchAction, type SearchGroup, type SearchPickDetail, type SearchPreviewSource, type SearchSource } from "./model.ts";
import { drawPaths, drawRowIcon } from "./draw.ts";
import { iconPaths, rowIconSpec } from "./icons.ts";
import type { PreviewControl, PreviewHost } from "./preview-ui.ts";
import { highlight } from "./rank.ts";
import { createSearchRunner, type SearchRunner } from "./runner.ts";
import { STYLES } from "./styles.ts";
import { DEFAULT_DEBOUNCE, DEFAULT_PER_GROUP, DEFAULT_WINDOW, MIN_NAME_WIDTH, NEAR_END, NEAR_ROWS, whole, type Mode, type NavEntry, type NavLine } from "./nav.ts";
import { countPhrase, languageOf, wordsFor, type SearchBoxWords } from "./words.ts";

export { EVENT, TAG };
export type { SearchPickDetail };

/**
 * A search box that shows results in groups. The page sets `source` (an async function `(query, { signal, group }) => groups`) and listens for `kazoku-search-pick` with `{ id, group, action }`.
 * `lang` picks the labels. `theme` is `light`, `dark` or omitted. `debounce` is the delay in ms after typing before the source is called (120). `per-group` is how many rows each group shows (3).
 * `window` is how many rows a narrowed group draws at a time (20). `shortcut` names keys that focus the box (`/`, `mod+k`; off when omitted). `placeholder` replaces the box's hint (by default the word for Search).
 * An action with `disabled` (and a `title` saying why) does nothing when pressed. A toggle's change is announced politely (`Favourite Mars, on`).
 * A row may have an `icon` (drawn before its name) and a `preview`. `loadPreview` is the page's function for rows without a preview. With either, the highlighted row's preview is shown beside the list in a wide popup
 * (about 540 px or more; the popup grows to this if the page has room), or in a narrow one in a sheet opened by a Details button. `preview="off"` turns previews off. Nothing is requested for a row that is not highlighted.
 *
 * @example
 * import "@johnmorrisdotca/kazoku-ui/search-box/define";
 * const box = document.querySelector("kazoku-search-box");
 * box.source = async (query, { signal, group }) => (await fetch(`/search?q=${encodeURIComponent(query)}&group=${group}`, { signal })).json();
 * box.addEventListener("kazoku-search-pick", (event) => console.log(event.detail.id, event.detail.action));
 */
export class SearchBoxElement extends HTMLElement {
  static observedAttributes = ["lang", "theme", "shortcut", "debounce", "per-group", "window", "placeholder", "preview"];

  #root: ShadowRoot;
  #source: SearchSource | undefined;
  #runner: SearchRunner;
  #stop?: () => void;
  #groups: SearchGroup[] = [];
  #narrowed = "";
  #windowCount = DEFAULT_WINDOW;
  #mode: Mode = "idle";
  #closed = false;
  #nav: NavEntry[] = [];
  #active = -1;
  #col = 0;
  #draws = 0;
  #flips = new Map<string, boolean>();
  #chipKey = "";
  #lines: PlanLine[] = [];
  #ro?: ResizeObserver;
  /** The index of the row whose extra actions a press on "more" opened, or -1. */
  #moreOpen = -1;
  #listening = false;
  #uid = 0;
  /** True while the box refocuses its own input, so the focus handler does not reopen a popup that was just closed. */
  #refocus = false;
  #loadPreview: SearchPreviewSource | undefined;
  /** The preview feature (the pane, the loader, the layout). It is created, and its code loaded, only when the box first has a preview to show. */
  #pc: PreviewControl | undefined;
  #pcAsked = false;
  #hasIcons = false;
  #wasOpen = false;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
    // read at each request, so the attribute can change after the box is made
    const debounce = (): number => whole(this.getAttribute("debounce"), DEFAULT_DEBOUNCE, 0);
    this.#runner = createSearchRunner({
      source: () => this.#source,
      get debounceMs() {
        return debounce();
      },
      onStart: () => this.#onStart(),
      onAnswer: (groups, _query, group) => this.#onAnswer(groups, group),
      onFail: () => this.#onFail(),
    });
  }

  /** True when each row has the Details action: in a narrow layout, and with touch. */
  get #info(): boolean {
    return this.#pc?.info ?? false;
  }

  /** Load the preview code once and redraw. A page without previews never gets here. If loading fails, the box works without previews. */
  #askPreview(): void {
    if (this.#pcAsked) return;
    this.#pcAsked = true;
    import("./preview-ui.ts").then(
      (module) => {
        this.#pc = module.createPreviewControl(this.#previewHost());
        if (this.isConnected) this.#redrawKeeping();
      },
      () => undefined,
    );
  }

  /** The parts of the box the preview module reads and changes. */
  #previewHost(): PreviewHost {
    return {
      root: this.#root,
      element: this,
      nonce: this.nonce ?? "",
      words: () => this.#words(),
      lang: () => this.#lang(),
      groups: () => this.#groups,
      rows: () => this.#nav,
      active: () => this.#active,
      setActive: (index, col) => {
        this.#active = index;
        this.#col = col;
        this.#moreOpen = -1;
      },
      mark: (scroll) => this.#mark(scroll),
      activate: (entry, col) => this.#activate(entry as NavEntry, col),
      measure: () => this.#measure(),
      redraw: () => this.#redrawKeeping(),
      pressed: (group, id, action) => this.#flips.get(`${group}\u0000${id}\u0000${action}`),
      loadPreview: () => this.#loadPreview,
      delay: () => whole(this.getAttribute("preview-delay"), 150, 0),
      say: (text) => { this.#el("#status").textContent = text; },
      input: () => this.#input(),
      focusInput: () => {
        this.#refocus = true;
        this.#input()?.focus();
        this.#refocus = false;
      },
    };
  }

  /** The page's search function: `(query, { signal, group }) => groups`. The box gets results only from this. */
  get source(): SearchSource | undefined {
    return this.#source;
  }

  set source(source: SearchSource | undefined) {
    this.#source = source;
  }

  /**
   * The page's function for the previews of rows without a `preview`: `(row, { signal, group }) => preview`. It is called after a row has stayed highlighted for a short delay (`preview-delay`, 150 ms).
   * Moving to another row aborts the call, and a late answer is ignored. Answers are cached by row and language, so highlighting the same row again makes no call. Setting this property clears the cache and cancels any pending call.
   *
   * @example
   * box.loadPreview = async (row, { signal, group }) => (await fetch(`/previews/${group}/${row.id}.json`, { signal })).json();
   */
  get loadPreview(): SearchPreviewSource | undefined {
    return this.#loadPreview;
  }

  set loadPreview(load: SearchPreviewSource | undefined) {
    this.#loadPreview = load;
    this.#pc?.loader.clear();
    if (this.#root.querySelector(".field")) this.#redrawKeeping();
  }

  /**
   * Clears the cached previews and cancels any pending call, then requests the highlighted row again. Use it when the page's data changes.
   *
   * @example
   * box.clearPreviews();
   */
  clearPreviews(): void {
    this.#pc?.clearAll();
  }

  /** The hint in the empty box. If omitted or empty, it is the word for Search in the box's language. Reading returns the text shown; setting writes the `placeholder` attribute. */
  get placeholder(): string {
    return this.getAttribute("placeholder") || this.#words().search;
  }

  set placeholder(text: string) {
    this.setAttribute("placeholder", text);
  }

  /** The text in the box. Setting it calls the source, as typing does. */
  get value(): string {
    return this.#input()?.value ?? "";
  }

  set value(text: string) {
    const input = this.#input();
    if (!input) return;
    input.value = text;
    this.#closed = false;
    this.#changed();
  }

  /** The number of times the results have been drawn, for tests. Each answer draws once; moving the highlight does not draw. */
  get drawCount(): number {
    return this.#draws;
  }

  connectedCallback(): void {
    adoptStyles(this.#root, STYLES, this.nonce);
    const stopScheme = watchScheme(this);
    const stopLanguage = followLanguage(this, () => this.#paintWords());
    this.#stop = (): void => {
      stopScheme();
      stopLanguage();
    };
    this.#mount();
    this.#paintWords();
    this.#listen();
    // the popup's width decides how many actions a row can show and whether the chips fade at an edge; both are read again when it changes, and when it is first shown
    if (typeof ResizeObserver !== "undefined") {
      this.#ro ??= new ResizeObserver(() => {
        this.#pc?.relayout();
        this.#measure();
      });
      this.#ro.observe(this.#el(".panel"));
      // the box's own width decides whether the preview has a column of its own
      this.#ro.observe(this);
    }
    this.ownerDocument.defaultView?.addEventListener("resize", this.#onResize);
    // a press anywhere else closes the popup: on a touch screen a tap on plain page text does not take the focus from the box, so the focus leaving is not enough
    this.ownerDocument.addEventListener("pointerdown", this.#onOutside, true);
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
    this.#ro?.disconnect();
    this.ownerDocument.defaultView?.removeEventListener("resize", this.#onResize);
    this.ownerDocument.removeEventListener("pointerdown", this.#onOutside, true);
    this.#pc?.loader.cancel();
    this.#runner.cancel();
    if (this.#mode === "busy") this.#mode = this.#nav.length > 0 ? "answer" : "idle";
    this.#root.querySelector("#grid")?.removeAttribute("aria-busy");
    this.#unlisten();
  }

  attributeChangedCallback(name: string): void {
    // a box written in the page gets its attributes before it is drawn
    if (!this.isConnected || !this.#root.querySelector("#grid")) return;
    if (name === "shortcut") {
      this.#unlisten();
      this.#listen();
      this.#paintShortcut();
    } else if (name === "lang") this.#paintWords();
    else if (name === "placeholder") this.#paintPlaceholder();
    else if (name === "per-group" || name === "window") this.#draw();
    else if (name === "preview") this.#redrawKeeping();
  }

  #onOutside = (event: PointerEvent): void => {
    if (this.#closed || this.#el<HTMLElement>(".panel").hidden || event.composedPath().includes(this)) return;
    this.close();
  };

  #onResize = (): void => this.#pc?.relayout();

  /** Focus the box. */
  override focus(options?: FocusOptions): void {
    this.#input()?.focus(options);
  }

  /** Close the popup and keep the text. */
  close(): void {
    this.#closed = true;
    this.#moreOpen = -1;
    this.#sync();
  }

  /** Empty the box, close the popup, and remove the narrowing. */
  clear(): void {
    const input = this.#input();
    if (input) input.value = "";
    this.#narrowed = "";
    this.#changed();
  }

  /** Set a toggle action's state in the drawn rows without calling the source again. */
  setPressed(group: string, id: string, action: string, pressed: boolean): void {
    this.#flips.set(`${group}\u0000${id}\u0000${action}`, pressed);
    for (const entry of this.#nav) {
      if (entry.line.type !== "row" || entry.line.group.id !== group || entry.line.row.id !== id) continue;
      entry.actions.forEach((one, i) => {
        if (one.id === action && one.pressed !== undefined) entry.buttons[i]?.setAttribute("aria-pressed", String(pressed));
      });
    }
    this.#pc?.pane.setPressed({ group, id }, action, pressed);
  }

  #lang(): Language {
    return languageOf(this.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
  }

  #words(): SearchBoxWords {
    return wordsFor(this.#lang());
  }

  #input(): HTMLInputElement | null {
    return this.#root.querySelector("input");
  }

  #el<T extends HTMLElement>(selector: string): T {
    return this.#root.querySelector(selector) as T;
  }

  #mount(): void {
    // built once: a box moved to another place on the page keeps its field and its popup
    if (this.#root.querySelector(".field")) return;
    const { field, input, panel, chips } = buildBox(this.ownerDocument);
    this.#root.append(field);

    input.addEventListener("input", () => {
      this.#closed = false;
      this.#changed();
    });
    input.addEventListener("keydown", (event) => this.#onKey(event));
    field.addEventListener("keydown", (event) => {
      // Escape from a chip closes the popup and returns focus to the box
      if (event.key === "Escape" && event.target !== input) {
        event.preventDefault();
        // from the sheet's own buttons, Escape closes the sheet first
        if (this.#pc?.sheet) {
          // move focus first: hiding a focused button would close the popup
          this.#refocus = true;
          input.focus();
          this.#refocus = false;
          this.#pc.closeSheet();
          return;
        }
        this.close();
        this.#refocus = true;
        input.focus();
        this.#refocus = false;
      }
    });
    field.addEventListener("focusout", (event) => {
      const next = event.relatedTarget as Node | null;
      if (next && this.#root.contains(next)) return;
      if (!this.#closed) this.close();
    });
    input.addEventListener("focus", () => {
      // refocusing a box that still has results shows them again
      if (!this.#refocus && this.#closed && this.#mode === "answer" && this.value.trim() !== "" && this.#nav.length > 0) {
        this.#closed = false;
        this.#sync();
      }
    });
    // a press on the popup must not take focus from the box, or the keyboard would stop working
    chips.addEventListener("scroll", () => this.#fades(), { passive: true });
    panel.addEventListener("mousedown", (event) => event.preventDefault());
    panel.addEventListener("click", (event) => this.#onClick(event));
    panel.addEventListener("pointermove", (event) => this.#pc?.hover(event));
    // as the user scrolls a long list, the next batch is drawn before the end is reached
    panel.addEventListener("scroll", () => this.#fill(), { passive: true });
  }

  #paintWords(): void {
    const words = this.#words();
    const input = this.#input();
    if (!input) return;
    (this.#root.querySelector("label") as HTMLElement).textContent = words.search;
    input.setAttribute("aria-label", words.search);
    this.#paintPlaceholder();
    this.#el("[role=group]").setAttribute("aria-label", words.kinds);
    this.#el("#grid").setAttribute("aria-label", words.results);
    this.#pc?.pane.words(words);
    this.#paintShortcut();
    this.#chipKey = "";
    this.#draw();
  }

  #paintPlaceholder(): void {
    const input = this.#input();
    if (input) input.placeholder = this.placeholder;
  }

  #paintShortcut(): void {
    const input = this.#input();
    if (!input) return;
    const chords = chordsOf(this.getAttribute("shortcut"));
    if (chords.length === 0) {
      input.removeAttribute("aria-keyshortcuts");
      return;
    }
    const name = (c: Chord): string => [c.mod ? "Control" : c.ctrl ? "Control" : "", c.meta ? "Meta" : "", c.alt ? "Alt" : "", c.key.length === 1 ? c.key.toUpperCase() : c.key].filter(Boolean).join("+");
    input.setAttribute("aria-keyshortcuts", chords.flatMap((c) => (c.mod ? [name({ ...c, mod: false, ctrl: true }), name({ ...c, mod: false, meta: true })] : [name(c)])).join(" "));
  }

  #listen(): void {
    if (this.#listening || chordsOf(this.getAttribute("shortcut")).length === 0) return;
    this.ownerDocument.addEventListener("keydown", this.#onShortcut);
    this.#listening = true;
  }

  #unlisten(): void {
    if (!this.#listening) return;
    this.ownerDocument.removeEventListener("keydown", this.#onShortcut);
    this.#listening = false;
  }

  #onShortcut = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.repeat) return;
    // ignore shortcuts typed in a text field, including this one
    if (editable(event.composedPath()[0])) return;
    if (!chordsOf(this.getAttribute("shortcut")).some((chord) => chordMatches(chord, event))) return;
    event.preventDefault();
    const input = this.#input();
    input?.focus();
    input?.select();
  };

  /** The text changed: call the source, or close if it is empty. */
  #changed(): void {
    const query = this.value.trim();
    if (query === "") {
      this.#runner.cancel();
      this.#groups = [];
      this.#narrowed = "";
      this.#mode = "idle";
      this.#flips.clear();
      this.#active = -1;
      this.#draw();
      this.#el("#grid").removeAttribute("aria-busy");
      this.#el("#status").textContent = "";
      return;
    }
    this.#runner.cancel();
    this.#runner.request(query, this.#narrowed);
    // with no source yet there is nothing to wait for
    if (this.#source !== undefined && (this.#mode === "idle" || this.#mode === "failed")) this.#mode = "busy";
    this.#sync();
  }

  #asking(group: string, immediate: boolean): void {
    const query = this.value.trim();
    if (query === "") return;
    this.#runner.request(query, group, immediate);
  }

  #onStart(): void {
    this.#el("#grid").setAttribute("aria-busy", "true");
    if (this.#mode === "idle" || this.#nav.length === 0) this.#mode = "busy";
    this.#sync();
  }

  #onAnswer(groups: readonly SearchGroup[], group: string): void {
    this.#groups = [...groups];
    this.#flips.clear();
    this.#windowCount = whole(this.getAttribute("window"), DEFAULT_WINDOW, 1);
    this.#mode = "answer";
    // the rows are new and nothing is highlighted, so the pane goes back to its hint
    this.#pc?.reset();
    // if the user has moved focus elsewhere, keep the popup closed. A popup closed with Escape stays closed until they type or press Down
    if (this.#root.activeElement === null) this.#closed = true;
    this.#active = -1;
    this.#col = 0;
    this.#el("#grid").removeAttribute("aria-busy");
    this.#draw();
    const words = this.#words();
    const found = group === "" ? undefined : this.#groups.find((one) => one.id === group);
    this.#el("#status").textContent = found ? `${found.label}${words.join}${countPhrase(words, Math.max(found.total, found.rows.length))}` : announcement(words, this.#groups);
  }

  #onFail(): void {
    this.#mode = "failed";
    this.#el("#grid").removeAttribute("aria-busy");
    this.#el("#status").textContent = this.#words().failed;
    this.#sync();
  }

  /** Draws all the rows. Called for each new answer and each layout or option change, never for a keystroke or a move of the highlight. */
  #draw(): void {
    const doc = this.ownerDocument;
    const words = this.#words();
    const grid = this.#el<HTMLElement>("#grid");
    const query = this.value.trim();
    const perGroup = whole(this.getAttribute("per-group"), DEFAULT_PER_GROUP, 1);
    this.#lines = planLines(this.#groups, this.#narrowed, perGroup, whole(this.getAttribute("window"), DEFAULT_WINDOW, 1), this.#windowCount);
    this.#hasIcons = this.#lines.some((line) => line.type === "row" && rowIconSpec(line.row.icon) !== undefined);
    // previews are on if a drawn row has one or the page can load one. In a narrow popup, or with touch, each row then has a Details action
    const wanted = this.getAttribute("preview") !== "off" && (this.#loadPreview !== undefined || this.#lines.some((line) => line.type === "row" && line.row.preview !== undefined));
    if (wanted && this.#pc === undefined) this.#askPreview();
    this.#pc?.prepare(wanted);
    this.#draws += 1;
    grid.replaceChildren();
    this.#nav = [];
    this.#moreOpen = -1;
    let section: HTMLElement | undefined;
    for (const line of this.#lines) {
      if (line.type === "header") {
        section = doc.createElement("div");
        section.setAttribute("role", "rowgroup");
        const head = doc.createElement("div");
        head.setAttribute("role", "row");
        head.className = "head";
        const cell = doc.createElement("div");
        cell.setAttribute("role", "rowheader");
        cell.className = "gh";
        const name = doc.createElement("span");
        name.textContent = line.group.label;
        const count = doc.createElement("span");
        count.className = "n";
        count.textContent = String(Math.max(line.group.total, line.group.rows.length));
        cell.append(name, count);
        head.append(cell);
        section.append(head);
        // one phrase ("Stars 5"), so a screen reader does not run the name and the count together
        section.setAttribute("aria-label", words.kindCount.replace("{label}", line.group.label).replace("{n}", String(Math.max(line.group.total, line.group.rows.length))));
        grid.append(section);
      } else if (section) {
        section.append(this.#drawLine(line, query, words));
      }
    }
    this.#paintChips();
    this.#paintCount();
    this.#sync();
    this.#measure();
    this.#fill();
  }

  /** Update the count line (rows drawn out of the group's total). It is hidden when all the rows are drawn. */
  #paintCount(): void {
    const el = this.#el<HTMLElement>(".count");
    const group = this.#narrowed === "" ? undefined : this.#groups.find((one) => one.id === this.#narrowed);
    const total = group ? Math.max(group.total, group.rows.length) : 0;
    const drawn = this.#drawnRows();
    el.hidden = group === undefined || drawn >= total;
    if (el.hidden) return;
    const where = this.#lang() === "ja" ? "ja-JP" : this.#lang() === "fr" ? "fr-CA" : "en-US";
    el.textContent = this.#words().showing.replace("{n}", drawn.toLocaleString(where)).replace("{total}", total.toLocaleString(where));
  }

  /** The number of result rows drawn, not counting the Show more line. */
  #drawnRows(): number {
    const tail = this.#nav[this.#nav.length - 1];
    return this.#nav.length - (tail && tail.line.type !== "row" ? 1 : 0);
  }

  /**
   * Append the next batch of a narrowed group, keeping the scroll position, highlight and previews. Returns false if no rows are left. If a new row is the first with
   * an icon or a preview, the layout changes, so the whole list is redrawn.
   */
  #reveal(): boolean {
    const tail = this.#nav[this.#nav.length - 1];
    const section = this.#el<HTMLElement>("#grid").lastElementChild as HTMLElement | null;
    if (this.#narrowed === "" || !tail || tail.line.type !== "more" || !section) return false;
    const group = tail.line.group;
    const step = whole(this.getAttribute("window"), DEFAULT_WINDOW, 1);
    const have = this.#nav.length - 1;
    const rows = group.rows.slice(have, have + step);
    if (rows.length === 0) return false;
    const newIcons = !this.#hasIcons && rows.some((row) => rowIconSpec(row.icon) !== undefined);
    const newPreviews = !this.#pcAsked && this.getAttribute("preview") !== "off" && (this.#loadPreview !== undefined || rows.some((row) => row.preview !== undefined));
    this.#windowCount += step;
    if (newIcons || newPreviews) {
      this.#redrawKeeping();
      return true;
    }
    const query = this.value.trim();
    const words = this.#words();
    tail.el.remove();
    this.#nav.pop();
    this.#lines.pop();
    for (const row of rows) {
      const line: NavLine = { type: "row", group, row };
      this.#lines.push(line);
      section.append(this.#drawLine(line, query, words));
    }
    const remaining = group.rows.length - this.#nav.length;
    if (remaining > 0) {
      const line: NavLine = { type: "more", group, remaining };
      this.#lines.push(line);
      section.append(this.#drawLine(line, query, words));
    }
    this.#paintCount();
    this.#fit(have);
    return true;
  }

  /** Draw more rows while the popup is at or near the end of a narrowed list, a few batches at most at a time (each one makes the list longer, so the end moves away). */
  #fill(): void {
    const panel = this.#root.querySelector<HTMLElement>(".panel");
    if (!panel || panel.hidden || panel.clientHeight === 0) return;
    for (let i = 0; i < 20 && panel.scrollHeight - panel.scrollTop - panel.clientHeight < NEAR_END; i += 1) if (!this.#reveal()) break;
  }

  #drawLine(line: NavLine, query: string, words: SearchBoxWords): HTMLElement {
    const doc = this.ownerDocument;
    const el = doc.createElement("div");
    el.setAttribute("role", "row");
    el.className = "row";
    this.#uid += 1;
    el.id = `r${this.#uid}`;
    el.dataset.i = String(this.#nav.length);
    el.setAttribute("aria-selected", "false");
    // if the narrowed list is longer than what is drawn, give each row its position in the whole list (rows are drawn from the first, so this is the row number)
    if (line.type === "row" && this.#narrowed !== "") {
      const size = Math.max(line.group.total, line.group.rows.length);
      if (size > whole(this.getAttribute("window"), DEFAULT_WINDOW, 1)) {
        el.setAttribute("aria-setsize", String(size));
        el.setAttribute("aria-posinset", String(this.#nav.length + 1));
      }
    }
    const main = doc.createElement("div");
    main.setAttribute("role", "gridcell");
    main.className = "main";
    const text = doc.createElement("span");
    text.className = "label";
    this.#uid += 1;
    main.id = `m${this.#uid}`;
    main.setAttribute("aria-selected", "false");
    const entry: NavEntry = { line, el, actions: [], buttons: [], main, cells: [], shown: 0 };
    if (line.type === "row") {
      for (const part of highlight(line.row.label, query)) {
        if (part.match) {
          const mark = doc.createElement("mark");
          mark.textContent = part.text;
          text.append(mark);
        } else text.append(doc.createTextNode(part.text));
      }
      main.append(text);
      if (line.row.detail) {
        const detail = doc.createElement("span");
        detail.className = "detail";
        detail.textContent = line.row.detail;
        main.append(detail);
      }
      if (this.#hasIcons) el.append(drawRowIcon(doc, rowIconSpec(line.row.icon)));
      el.append(main);
      entry.actions = actionsOf(line.row, words.open);
      const own = line.row.actions !== undefined && line.row.actions.length > 0;
      if (this.#info) entry.actions.push({ id: PREVIEW_ACTION_ID, label: words.details, icon: "info" });
      entry.shown = entry.actions.length;
      // the default action has no button (the row's text serves as it). A placeholder keeps the cell numbers aligned with the action numbers
      if (!own && this.#info) {
        entry.cells.push(doc.createElement("div"));
        entry.buttons.push(doc.createElement("button"));
      }
      entry.actions.forEach((action, c) => {
        if (!own && c === 0) return;
        const cell = this.#drawAction(entry, line, action, c);
        el.append(cell);
      });
    } else {
      el.classList.add("extra");
      el.dataset.kind = line.type;
      text.textContent = line.type === "all" ? words.seeAll.replace("{n}", String(Math.max(line.group.total, line.group.rows.length))) : words.showMore;
      main.append(text);
      el.append(main);
    }
    this.#nav.push(entry);
    return el;
  }

  /** Add the cell and button for one action. `c` is the action's index in the row, also its column for the arrow keys. */
  #drawAction(entry: NavEntry, line: Extract<NavLine, { type: "row" }>, action: SearchAction, c: number): HTMLElement {
    const doc = this.ownerDocument;
    const cell = doc.createElement("div");
    cell.setAttribute("role", "gridcell");
    cell.className = "cell";
    this.#uid += 1;
    cell.id = `c${this.#uid}`;
    cell.setAttribute("aria-selected", "false");
    const button = doc.createElement("button");
    button.type = "button";
    button.tabIndex = -1;
    this.#uid += 1;
    button.id = `a${this.#uid}`;
    button.dataset.act = action.id;
    const paths = iconPaths(action.icon);
    if (paths) {
      // an icon button: the label is kept for the tooltip, the "more" actions of a narrow row and the accessible name below
      button.className = "ic";
      button.title = action.label;
      const lab = doc.createElement("span");
      lab.className = "lab";
      lab.textContent = action.label;
      button.append(drawPaths(doc, paths), lab);
    } else button.textContent = action.label;
    button.setAttribute("aria-label", `${action.label} ${line.row.label}`);
    const flipped = this.#flips.get(`${line.group.id}\u0000${line.row.id}\u0000${action.id}`);
    const pressed = flipped ?? action.pressed;
    if (pressed !== undefined) button.setAttribute("aria-pressed", String(pressed));
    if (!isActionEnabled(action)) {
      // use aria-disabled, not `disabled`, so the button keeps its tooltip and a screen reader user who arrows to it hears the reason
      button.setAttribute("aria-disabled", "true");
      cell.setAttribute("aria-disabled", "true");
      if (action.title) {
        button.title = action.title;
        const why = doc.createElement("span");
        why.hidden = true;
        this.#uid += 1;
        why.id = `d${this.#uid}`;
        why.textContent = action.title;
        cell.append(why);
        button.setAttribute("aria-describedby", why.id);
        cell.setAttribute("aria-describedby", why.id);
        // the preview pane adds its id to the active cell's description and keeps this one
        cell.dataset.why = why.id;
        if (c === 0) {
          entry.main.setAttribute("aria-describedby", why.id);
          entry.main.dataset.why = why.id;
        }
      }
      if (c === 0) entry.main.setAttribute("aria-disabled", "true");
    }
    cell.append(button);
    entry.buttons.push(button);
    entry.cells.push(cell);
    return cell;
  }

  #paintChips(): void {
    const box = this.#el<HTMLElement>(".chips");
    const words = this.#words();
    // the chips follow the answer, but while narrowed, an answer with only one group keeps the previous chips
    const fresh = chipsOf(this.#groups);
    const chips = fresh.length > 1 || this.#narrowed === "" ? fresh : this.#chipsKept;
    if (fresh.length > 1) this.#chipsKept = fresh;
    const show = chips.length > 1 || (this.#narrowed !== "" && chips.length > 0);
    box.hidden = !show;
    const key = JSON.stringify(chips) + words.all;
    if (key !== this.#chipKey) {
      this.#chipKey = key;
      const doc = this.ownerDocument;
      // if a focused chip is redrawn, focus its replacement, so keyboard users stay in the box
      const focused = (this.#root.activeElement as HTMLElement | null)?.dataset?.chip;
      box.replaceChildren();
      const add = (id: string, label: string, total: number | null): void => {
        const button = doc.createElement("button");
        button.type = "button";
        button.dataset.chip = id;
        button.append(doc.createTextNode(label));
        if (total !== null) {
          const n = doc.createElement("span");
          n.className = "n";
          n.textContent = String(total);
          button.append(n);
        }
        box.append(button);
      };
      add("", words.all, null);
      for (const chip of chips) add(chip.id, chip.label, chip.total);
      if (focused !== undefined) (box.querySelector<HTMLButtonElement>(`button[data-chip="${CSS.escape(focused)}"]`) ?? box.querySelector<HTMLButtonElement>("button"))?.focus();
    }
    for (const button of box.querySelectorAll("button")) button.setAttribute("aria-pressed", String((button.dataset.chip ?? "") === this.#narrowed));
    this.#fades();
  }

  /** Draw the rows again (a layout or an option changed) and put the highlight back on the same row and column. */
  #redrawKeeping(): void {
    if (!this.#root.querySelector(".field")) return;
    const at = this.#nav[this.#active];
    const keep = at?.line.type === "row" ? { group: at.line.group.id, id: at.line.row.id, col: this.#col } : undefined;
    this.#draw();
    if (keep === undefined) return;
    const i = this.#nav.findIndex((one) => one.line.type === "row" && one.line.group.id === keep.group && one.line.row.id === keep.id);
    if (i < 0) return;
    this.#active = i;
    this.#col = Math.min(keep.col, (this.#nav[i]?.actions.length ?? 1) - 1);
    this.#mark(false);
  }

  /** Measure the popup to decide which actions fit on each row and whether the chips overflow. Does nothing while the popup is hidden; showing it changes its size, which calls this again. */
  #measure(): void {
    this.#fit(0);
    this.#fades();
  }

  /** The chips scroll sideways instead of wrapping. Fade each edge that has more chips beyond it. */
  #fades(): void {
    const box = this.#root.querySelector<HTMLElement>(".chips");
    if (!box) return;
    const room = box.scrollWidth - box.clientWidth;
    const start = room > 1 && box.scrollLeft > 1;
    const end = room > 1 && box.scrollLeft < room - 1;
    const fade = [start ? "start" : "", end ? "end" : ""].filter(Boolean).join(" ");
    if (fade === "") box.removeAttribute("data-fade");
    else box.setAttribute("data-fade", fade);
  }

  /** On a row too narrow for its actions, the last ones go behind the "more" button. Every action stays in the grid, so the arrows still reach them; only their place on the row changes. */
  #fit(from: number): void {
    const panel = this.#root.querySelector<HTMLElement>(".panel");
    // with the sheet open the rows are hidden and have no width to measure; they are measured again when the list comes back
    if (!panel || panel.hidden || panel.clientWidth === 0 || panel.hasAttribute("data-sheet")) return;
    const view = this.ownerDocument.defaultView;
    for (const entry of this.#nav.slice(from)) {
      if (entry.actions.length < 2) continue;
      // measure with every action on the line
      entry.el.removeAttribute("data-more");
      for (const cell of entry.cells) cell.removeAttribute("data-ovf");
      if (entry.more) entry.more.hidden = true;
      const style = view?.getComputedStyle(entry.el);
      const pad = (parseFloat(style?.paddingLeft ?? "0") || 0) + (parseFloat(style?.paddingRight ?? "0") || 0);
      const gap = parseFloat(style?.columnGap ?? "0") || 0;
      const room = entry.el.clientWidth - pad - MIN_NAME_WIDTH - gap;
      const widths = entry.buttons.map((button) => button.getBoundingClientRect().width);
      let shown = actionsFit(room, widths, 0, gap);
      if (shown < widths.length) {
        // the button is made only for a row that needs it
        const more = entry.more ?? this.#makeMore(entry);
        more.hidden = false;
        shown = actionsFit(room, widths, more.getBoundingClientRect().width, gap);
      }
      entry.shown = shown;
      entry.cells.forEach((cell, c) => { cell.toggleAttribute("data-ovf", c >= shown); });
    }
    this.#mark();
  }

  /** The "more" button for the actions that do not fit. It is for pointer users; the arrow keys reach every action. Hidden from screen readers, which have the actions in the grid. */
  #makeMore(entry: NavEntry): HTMLButtonElement {
    const doc = this.ownerDocument;
    const more = doc.createElement("button");
    more.type = "button";
    more.tabIndex = -1;
    more.className = "ic more";
    more.setAttribute("aria-hidden", "true");
    more.setAttribute("aria-expanded", "false");
    more.title = this.#words().more;
    more.append(drawPaths(doc, ["M5.5 12h.01", "M12 12h.01", "M18.5 12h.01"]));
    const brk = doc.createElement("div");
    brk.className = "brk";
    brk.setAttribute("aria-hidden", "true");
    entry.el.append(more, brk);
    entry.more = more;
    return more;
  }

  #chipsKept: Array<{ id: string; label: string; total: number }> = [];

  /** Update the popup, the note and the combobox state. */
  #sync(): void {
    const words = this.#words();
    const input = this.#input();
    if (!input) return;
    const query = this.value.trim();
    const grid = this.#el<HTMLElement>("#grid");
    const note = this.#el<HTMLElement>(".note");
    const panel = this.#el<HTMLElement>(".panel");
    const hasRows = this.#nav.length > 0;
    let text = "";
    if (this.#mode === "busy" && !hasRows) text = words.searching;
    else if (this.#mode === "failed") text = words.failed;
    else if (this.#mode === "answer" && !hasRows) text = words.empty;
    grid.hidden = !hasRows;
    note.hidden = text === "";
    note.textContent = text;
    const open = query !== "" && !this.#closed && this.#mode !== "idle" && (hasRows || text !== "");
    panel.hidden = !open;
    // closing the popup resets the preview, so it opens with the hint next time
    if (!open && this.#wasOpen) this.#pc?.reset();
    this.#wasOpen = open;
    const expanded = open && hasRows;
    this.#pc?.apply(hasRows);
    input.setAttribute("aria-expanded", String(expanded));
    if (!expanded) {
      this.#active = -1;
      input.removeAttribute("aria-activedescendant");
    } else this.#mark();
  }

  #onKey(event: KeyboardEvent): void {
    // during IME composition (Japanese, Chinese, Korean) these keys belong to the input method, not the list
    if (event.isComposing || event.keyCode === 229) return;
    const input = event.currentTarget as HTMLInputElement;
    const expanded = input.getAttribute("aria-expanded") === "true";
    const key = event.key;
    if (this.#pc?.sheet) {
      // the sheet is the first thing Escape closes, and a move to another row goes back to the list
      if (key === "Escape") {
        event.preventDefault();
        this.#pc.closeSheet();
        return;
      }
      if (key === "ArrowDown" || key === "ArrowUp") this.#pc.closeSheet();
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      if (event.altKey && key === "ArrowDown") {
        if (this.#nav.length > 0 && this.value.trim() !== "") {
          event.preventDefault();
          this.#closed = false;
          this.#sync();
        }
        return;
      }
      if (this.#nav.length === 0) return;
      event.preventDefault();
      if (!expanded) {
        this.#closed = false;
        this.#sync();
      }
      this.#active = stepIndex(this.#active, this.#nav.length, key === "ArrowDown" ? 1 : -1);
      this.#col = 0;
      this.#moreOpen = -1;
      this.#reachEnd();
      this.#mark();
    } else if ((key === "PageDown" || key === "PageUp") && expanded && this.#nav.length > 0) {
      // move a page of rows at a time, continuing into the next batch when the drawn rows run out
      event.preventDefault();
      const panel = this.#el<HTMLElement>(".panel");
      const rowHeight = this.#nav[0]?.el.getBoundingClientRect().height || 40;
      const page = Math.max(1, Math.floor(panel.clientHeight / rowHeight) - 1);
      // if the page reaches the Show more line, draw the next batch first
      if (key === "PageDown" && this.#active + page >= this.#nav.length - 1) this.#reveal();
      const to = key === "PageDown" ? this.#active + page : this.#active - page;
      this.#active = Math.max(0, Math.min(this.#nav.length - 1, to));
      this.#col = 0;
      this.#moreOpen = -1;
      this.#reachEnd();
      this.#mark();
    } else if (key === "ArrowRight" || key === "ArrowLeft") {
      // move across the active row's actions. With no active row, or past the last action, the arrows move the caret as in any field
      const entry = this.#nav[this.#active];
      if (!expanded || !entry) return;
      const next = this.#col + (key === "ArrowRight" ? 1 : -1);
      if (next < 0 || next >= entry.actions.length) return;
      event.preventDefault();
      this.#col = next;
      this.#mark();
    } else if (key === "Enter") {
      const entry = this.#nav[this.#active];
      if (!expanded || !entry) return;
      event.preventDefault();
      this.#activate(entry, this.#col);
    } else if (key === "Escape") {
      if (expanded || !this.#el<HTMLElement>(".panel").hidden) {
        event.preventDefault();
        this.close();
      } else if (input.value !== "") {
        event.preventDefault();
        this.clear();
      }
    }
    // Home and End are not handled: they move the caret, not the highlight
  }

  /** If the highlight is near the end of a narrowed list's drawn rows, draw the next batch so the keyboard can keep going. On the Show more line itself, Enter does that. */
  #reachEnd(): void {
    if (this.#active >= this.#nav.length - NEAR_ROWS && this.#active < this.#nav.length - 1) this.#reveal();
  }

  /** Update the highlight without rebuilding: `aria-activedescendant` names the row (or the action), and the rows' attributes show it. */
  #mark(scroll = true): void {
    const input = this.#input();
    if (!input) return;
    // the box's `aria-activedescendant` always names a gridcell: the row's text cell for its first action, or the cell of the action the arrows reached
    this.#nav.forEach((entry, i) => {
      const on = i === this.#active;
      // the actions behind "more" are shown under the row while the highlight is on one of them, or after a press on the button
      const open = entry.shown < entry.actions.length && ((on && this.#col >= entry.shown) || this.#moreOpen === i);
      entry.el.toggleAttribute("data-more", open);
      entry.more?.setAttribute("aria-expanded", String(open));
      entry.el.setAttribute("aria-selected", String(on));
      entry.main.setAttribute("aria-selected", String(on && this.#col === 0));
      entry.buttons.forEach((button, c) => {
        const here = on && c === this.#col && c > 0;
        if (here) button.setAttribute("data-active", "");
        else button.removeAttribute("data-active");
        entry.cells[c]?.setAttribute("aria-selected", String(here));
      });
    });
    const entry = this.#nav[this.#active];
    // with the sheet open the list is hidden, so there is no active descendant
    if (!entry || this.#pc?.sheet) {
      input.removeAttribute("aria-activedescendant");
      this.#pc?.marked(undefined);
      return;
    }
    const target = this.#col > 0 ? (entry.cells[this.#col] ?? entry.main) : entry.main;
    input.setAttribute("aria-activedescendant", target.id);
    // request the preview; once it is for the active row, a screen reader hears it after the row
    this.#pc?.marked(target);
    if (scroll) target.scrollIntoView?.({ block: "nearest" });
  }

  #onClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    const chip = target?.closest<HTMLElement>("button[data-chip]");
    if (chip) {
      const id = chip.dataset.chip ?? "";
      this.#narrow(id === this.#narrowed ? "" : id);
      return;
    }
    const row = target?.closest<HTMLElement>("[role=row][data-i]");
    const entry = row ? this.#nav[Number(row.dataset.i)] : undefined;
    if (!row || !entry) return;
    if (target?.closest("button.more")) {
      const i = Number(row.dataset.i);
      this.#moreOpen = this.#moreOpen === i ? -1 : i;
      this.#mark();
      return;
    }
    const button = target?.closest<HTMLButtonElement>("button[data-act]");
    this.#activate(entry, button ? Math.max(0, entry.buttons.indexOf(button)) : 0);
  }

  #narrow(group: string): void {
    if (group === this.#narrowed && this.#mode !== "failed") return;
    this.#narrowed = group;
    this.#windowCount = whole(this.getAttribute("window"), DEFAULT_WINDOW, 1);
    this.#paintChips();
    this.#asking(group, true);
  }

  #activate(entry: NavEntry, col: number): void {
    const line = entry.line;
    if (line.type === "all") {
      this.#narrow(line.group.id);
      this.#input()?.focus();
      return;
    }
    if (line.type === "more") {
      const first = this.#nav.length - 1;
      this.#reveal();
      this.#active = Math.min(first, this.#nav.length - 1);
      this.#col = 0;
      this.#mark();
      return;
    }
    const action = entry.actions[col] ?? entry.actions[0];
    if (!action || !isActionEnabled(action)) return;
    if (action.id === PREVIEW_ACTION_ID) {
      this.#pc?.openDetails(entry, col);
      return;
    }
    const detail: SearchPickDetail = { id: line.row.id, group: line.group.id, action: action.id };
    if (action.pressed !== undefined) {
      const button = entry.buttons[entry.actions.indexOf(action)];
      const now = !(button?.getAttribute("aria-pressed") === "true");
      this.setPressed(line.group.id, line.row.id, action.id, now);
      detail.pressed = now;
      // focus stays in the input, and screen readers rarely announce aria-pressed on an active descendant, so announce the change in the box's live region
      this.#el("#status").textContent = toggleAnnouncement(this.#words(), action.label, line.row.label, now);
    }
    this.dispatchEvent(new CustomEvent<SearchPickDetail>(EVENT, { bubbles: true, composed: true, detail }));
    // a plain action ends the search; after a toggle the list stays open
    if (action.pressed === undefined) this.close();
  }
}
