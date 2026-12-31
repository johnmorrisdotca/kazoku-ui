// The panel layout of <kazoku-filter-bar>: one line (the page's search field, a Filters button, the count of matches and Clear), the chosen filters as chips, and a panel with a row for each group.
// The line and the panel stay in place; only the rows are drawn again, so the page's search field and the focus do not move. The element keeps the choices and this draws them.
import { activeChips, countText, fill, groupLabel, optionLabel, sameValue, type FilterChip, type FilterCounts, type FilterGroup, type FilterValue } from "./model.ts";
import type { FilterWords, Language } from "./words.ts";

/** What the panel asks the element to do. */
export interface PanelActions {
  toggle(group: FilterGroup, option: string): void;
  /** `done` when the user pressed Enter or left the box, rather than in the middle of typing. */
  range(group: FilterGroup, from: string, to: string, done: boolean): void;
  clear(): void;
  removeOwn(id: string): void;
  open(open: boolean): void;
}

/** What the panel shows. */
export interface PanelState {
  groups: readonly FilterGroup[];
  value: FilterValue;
  start: FilterValue;
  counts: FilterCounts;
  extra: readonly FilterChip[];
  count: number | undefined;
  total: number | undefined;
  open: boolean;
  name: string;
  language: Language;
  words: FilterWords;
}

const LIMIT = 10;

export class PanelView {
  readonly node: HTMLDivElement;
  #doc: Document;
  #actions: PanelActions;
  #open: HTMLButtonElement;
  #count: HTMLSpanElement;
  #clear: HTMLButtonElement;
  #chips: HTMLUListElement;
  #panel: HTMLDivElement;
  #rows: HTMLDivElement;
  #expanded = new Set<string>();
  #problems = new Map<string, "order" | "number">();
  #drawn = "";
  #state: PanelState | undefined;

  constructor(doc: Document, actions: PanelActions) {
    this.#doc = doc;
    this.#actions = actions;
    this.node = this.#el("div", "f");
    const line = this.#el("div", "f-line", "line");
    const search = this.#el("div", "f-search");
    const slot = this.#doc.createElement("slot");
    slot.name = "search";
    search.hidden = true;
    slot.addEventListener("slotchange", () => {
      search.hidden = slot.assignedElements().length === 0;
    });
    search.append(slot);
    this.#open = this.#button("f-open", "opener");
    this.#open.setAttribute("aria-controls", "f-panel");
    this.#open.addEventListener("click", () => actions.open(!this.#state?.open));
    this.#count = this.#el("span", "f-count", "count");
    this.#count.setAttribute("role", "status");
    this.#clear = this.#button("f-clear", "clear");
    this.#clear.addEventListener("click", () => {
      actions.clear();
      this.#open.focus();
    });
    line.append(search, this.#open, this.#count, this.#clear);
    this.#chips = this.#el("ul", "f-chips", "chips");
    this.#chips.setAttribute("role", "list");
    this.#panel = this.#el("div", "f-panel", "panel");
    this.#panel.id = "f-panel";
    this.#panel.setAttribute("role", "group");
    this.#rows = this.#el("div", "f-rows");
    const own = this.#doc.createElement("slot");
    own.name = "panel";
    this.#panel.append(this.#rows, own);
    for (const part of [this.#open, this.#panel] as HTMLElement[]) {
      part.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !this.#state?.open) return;
        event.preventDefault();
        actions.open(false);
        this.#open.focus();
      });
    }
    this.node.append(line, this.#chips, this.#panel);
  }

  /** Draws the rows again, for new groups or another language. Focus stays on the same choice. */
  build(state: PanelState): void {
    const at = this.#focused()?.dataset.key;
    this.#state = state;
    this.#drawn = "";
    this.#rows.replaceChildren(...state.groups.map((group, index) => this.#row(group, index, state)));
    this.paint(state);
    if (at !== undefined) this.#rows.querySelector<HTMLElement>(`[data-key="${CSS.escape(at)}"]`)?.focus({ preventScroll: true });
  }

  /** Says what is wrong with a group's boxes. `text` fills them, when the user did not type it. */
  report(id: string, problem: "order" | "number", text?: readonly [string, string]): void {
    this.#problems.set(id, problem);
    if (text !== undefined) {
      this.#boxes(id).forEach((box, at) => {
        box.value = text[at] ?? "";
      });
    }
  }

  /** Forgets a group's problem, or every group's, so that the next paint writes its boxes again. */
  forget(id?: string): void {
    for (const group of this.#state?.groups ?? []) {
      if (id !== undefined && group.id !== id) continue;
      this.#problems.delete(group.id);
      for (const box of this.#boxes(group.id)) delete box.dataset.shown;
    }
  }

  /** Updates what is chosen, the numbers, the chips and the line, in place. */
  paint(state: PanelState): void {
    this.#state = state;
    const { words, language } = state;
    const focused = this.#focused();
    const chips = [
      ...state.extra.map((chip) => ({ key: `own\n${chip.id}`, text: (language === "ja" && chip.labelJa) || chip.label, press: () => this.#actions.removeOwn(chip.id) })),
      ...activeChips(state.groups, state.value, state.start, language).map((chip) => ({ key: `${chip.group.id}\n${chip.value}`, text: chip.text, press: () => this.#actions.toggle(chip.group, chip.value) })),
    ];
    this.#paintChips(chips, words);
    const badge = this.#el("span", "badge", "badge", String(chips.length));
    badge.setAttribute("aria-hidden", "true");
    // The name read aloud starts with the words on the button, number and all.
    this.#open.replaceChildren(this.#doc.createTextNode(state.name), ...(chips.length > 0 ? [this.#doc.createTextNode(" "), badge] : []));
    this.#open.setAttribute("aria-label", chips.length > 0 ? `${state.name} ${fill(words.active, chips.length)}` : state.name);
    this.#open.setAttribute("aria-expanded", String(state.open));
    this.#open.classList.toggle("on", chips.length > 0);
    const count = countText(state.count, state.total, words);
    if (this.#count.textContent !== count) this.#count.textContent = count;
    this.#clear.textContent = words.clear;
    this.#clear.hidden = state.extra.length === 0 && sameValue(state.groups, state.value, state.start);
    this.#panel.hidden = !state.open;
    this.#panel.setAttribute("aria-label", state.name);
    state.groups.forEach((group, index) => {
      this.#paintRow(this.#rows.children[index] as HTMLElement, group, state);
    });
    // A choice that has just been disabled, or folded away, cannot keep the focus.
    if (focused !== null && this.#rows.contains(focused) && (focused.matches(":disabled") || focused.hidden)) {
      (focused.closest(".f-row")?.querySelector<HTMLElement>("button:not(:disabled):not([hidden])") ?? this.#open).focus();
    }
  }

  #paintChips(chips: readonly { key: string; text: string; press: () => void }[], words: FilterWords): void {
    this.#chips.hidden = chips.length === 0;
    this.#chips.setAttribute("aria-label", words.chosenList);
    const drawn = JSON.stringify(chips.map((chip) => [chip.key, chip.text, words.remove]));
    if (drawn === this.#drawn) return;
    this.#drawn = drawn;
    this.#chips.replaceChildren(
      ...chips.map((chip, at) => {
        const button = this.#button("f-chip", "chip", chip.text);
        const cross = this.#el("span", "f-cross", undefined, "×");
        cross.setAttribute("aria-hidden", "true");
        button.append(cross);
        button.setAttribute("aria-label", words.remove.replace("{filter}", () => chip.text));
        button.addEventListener("click", () => {
          chip.press();
          const left = this.#chips.querySelectorAll("button");
          (left[Math.min(at, left.length - 1)] ?? this.#open).focus();
        });
        const item = this.#el("li");
        item.append(button);
        return item;
      }),
    );
  }

  #row(group: FilterGroup, index: number, state: PanelState): HTMLElement {
    const { language, words } = state;
    const row = this.#el("div", "f-row", "row");
    row.dataset.group = group.id;
    const name = this.#el("span", "f-name", undefined, groupLabel(group, language));
    name.id = `f-row-${index}`;
    const body = this.#el("div", "f-body");
    row.setAttribute("role", "group");
    row.setAttribute("aria-labelledby", name.id);
    const options = this.#el("div", "f-options");
    for (const option of group.options) {
      const button = this.#button("f-option", "choice");
      button.dataset.value = option.value;
      button.dataset.key = `${group.id}\n${option.value}`;
      button.append(this.#el("span", "", undefined, optionLabel(option, language)));
      button.addEventListener("click", () => this.#actions.toggle(group, option.value));
      options.append(button);
    }
    if (group.options.length > (group.limit ?? LIMIT)) {
      const more = this.#button("f-more", "more");
      more.dataset.key = `${group.id}\nmore`;
      more.addEventListener("click", () => {
        if (!this.#expanded.delete(group.id)) this.#expanded.add(group.id);
        if (this.#state !== undefined) this.paint(this.#state);
      });
      options.append(more);
    }
    if (group.options.length > 0) body.append(options);
    if (group.range !== undefined) body.append(...this.#range(group, index, language, words));
    row.append(name, body);
    return row;
  }

  #range(group: FilterGroup, index: number, language: Language, words: FilterWords): HTMLElement[] {
    const range = group.range ?? {};
    const line = this.#el("div", "f-range", "range");
    const error = this.#el("p", "f-error", "error");
    error.id = `f-error-${index}`;
    error.setAttribute("role", "alert");
    const boxes = (["from", "to"] as const).map((end) => {
      const box = this.#el("input");
      box.type = "number";
      box.inputMode = "decimal";
      box.step = "any";
      box.autocomplete = "off";
      box.dataset.end = end;
      box.dataset.key = `${group.id}\n\n${end}`;
      if (range.min !== undefined) box.min = String(range.min);
      if (range.max !== undefined) box.max = String(range.max);
      box.placeholder = (end === "from" ? (range.fromPlaceholder ?? range.min) : (range.toPlaceholder ?? range.max))?.toString() ?? "";
      box.setAttribute("aria-label", `${groupLabel(group, language)}: ${words[end]}`);
      const label = this.#el("label");
      label.append(this.#el("span", "", undefined, words[end]), box);
      line.append(label);
      return box;
    });
    const read = (box: HTMLInputElement): string => (box.validity.badInput ? "?" : box.value);
    for (const box of boxes) {
      for (const type of ["input", "change"]) box.addEventListener(type, () => this.#actions.range(group, read(boxes[0] as HTMLInputElement), read(boxes[1] as HTMLInputElement), type === "change"));
    }
    const unit = (language === "ja" ? range.unitJa : undefined) ?? range.unit;
    if (unit) line.append(this.#el("span", "f-unit", undefined, unit));
    return [line, error];
  }

  #paintRow(row: HTMLElement, group: FilterGroup, state: PanelState): void {
    const chosen = state.value[group.id] ?? [];
    const counts = state.counts[group.id];
    const limit = group.limit ?? LIMIT;
    const expanded = this.#expanded.has(group.id);
    let folded = 0;
    row.querySelectorAll<HTMLButtonElement>(".f-option").forEach((button, at) => {
      const value = button.dataset.value ?? "";
      const on = chosen.includes(value);
      const count = counts === undefined ? undefined : (counts[value] ?? 0);
      button.setAttribute("aria-pressed", String(on));
      button.disabled = count === 0 && !on;
      button.querySelector(".f-n")?.remove();
      if (count !== undefined) button.append(this.#el("span", "f-n", undefined, String(count)));
      button.hidden = !expanded && at >= limit && !on;
      if (button.hidden) folded += 1;
    });
    const more = row.querySelector<HTMLButtonElement>(".f-more");
    if (more !== null) {
      more.textContent = expanded ? state.words.less : fill(state.words.more, folded);
      more.setAttribute("aria-expanded", String(expanded));
      more.hidden = !expanded && folded === 0;
    }
    if (group.range === undefined) return;
    const problem = this.#problems.get(group.id);
    const error = row.querySelector<HTMLElement>(".f-error");
    const text = problem === undefined ? "" : problem === "order" ? state.words.badOrder : state.words.badNumber;
    if (error !== null) {
      if (error.textContent !== text) error.textContent = text;
      error.hidden = text === "";
    }
    const ends = /^([\d.]*)-([\d.]*)$/.exec(chosen[0] ?? "");
    this.#boxes(group.id).forEach((box, at) => {
      box.setAttribute("aria-invalid", String(problem !== undefined));
      if (problem !== undefined && error !== null) box.setAttribute("aria-describedby", error.id);
      else box.removeAttribute("aria-describedby");
      // Boxes with a problem keep what was typed. The others are written only when their number changes, and the one being typed in keeps its text while it means the same number.
      const next = ends?.[at + 1] ?? "";
      if (problem !== undefined || box.dataset.shown === next) return;
      box.dataset.shown = next;
      if (box === this.#focused() && box.value !== "" && Number(box.value) === Number(next)) return;
      box.value = next;
    });
  }

  #boxes(id: string): HTMLInputElement[] {
    return [...this.#rows.querySelectorAll<HTMLInputElement>(`.f-row[data-group="${CSS.escape(id)}"] input`)];
  }

  #focused(): HTMLElement | null {
    return (this.node.getRootNode() as ShadowRoot).activeElement as HTMLElement | null;
  }

  #el<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", part?: string, text?: string): HTMLElementTagNameMap[K] {
    const node = this.#doc.createElement(tag);
    if (className !== "") node.className = className;
    if (part !== undefined) node.setAttribute("part", part);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  #button(className: string, part: string, text?: string): HTMLButtonElement {
    const button = this.#el("button", className, part, text);
    button.type = "button";
    return button;
  }
}
