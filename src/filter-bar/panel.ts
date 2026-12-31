// The panel layout of <kazoku-filter-bar>: one line (the page's search field, a Filters button, the count of matches and Clear), the chosen filters as chips, and a panel with a row for each group.
// The line and the panel stay in place; only the rows are drawn again, so the page's search field and the focus do not move. The element keeps the choices and this draws them.
import { activeChips, chosenText, countText, fill, groupLabel, optionLabel, optionMatches, optionOrder, sameValue, type FilterChip, type FilterCounts, type FilterGroup, type FilterValue, type RangeProblem } from "./model.ts";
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
  #found = new Map<string, string>();
  #unfolded = "";
  #problems = new Map<string, RangeProblem>();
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
      this.#found.clear();
      for (const box of this.#rows.querySelectorAll<HTMLInputElement>(".f-find")) box.value = "";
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
    const rows = state.groups.map((group, index) => this.#row(group, index, state));
    const folded = state.groups.filter((group) => group.folded === true);
    // The folded groups come last, after the row with their names.
    this.#rows.replaceChildren(...rows.filter((_, index) => state.groups[index]?.folded !== true), ...(folded.length > 0 ? [this.#foldedRow(folded, state)] : []), ...rows.filter((_, index) => state.groups[index]?.folded === true));
    this.paint(state);
    if (at !== undefined) this.#rows.querySelector<HTMLElement>(`[data-key="${CSS.escape(at)}"]`)?.focus({ preventScroll: true });
  }

  /** Says what is wrong with a group's boxes. `text` fills them, when the user did not type it. */
  report(id: string, problem: RangeProblem, text?: readonly [string, string]): void {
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
    // Text is written only when it changes. Leaving a number box paints the bar in the middle of a press, and Safari drops the press when the text under it has been replaced.
    if (this.#open.textContent !== (chips.length > 0 ? `${state.name} ${chips.length}` : state.name)) {
      const badge = this.#el("span", "badge", "badge", String(chips.length));
      badge.setAttribute("aria-hidden", "true");
      this.#open.replaceChildren(this.#doc.createTextNode(state.name), ...(chips.length > 0 ? [this.#doc.createTextNode(" "), badge] : []));
    }
    // The name read aloud starts with the words on the button, number and all.
    this.#open.setAttribute("aria-label", chips.length > 0 ? `${state.name} ${fill(words.active, chips.length)}` : state.name);
    this.#open.setAttribute("aria-expanded", String(state.open));
    this.#open.classList.toggle("on", chips.length > 0);
    const count = countText(state.count, state.total, words);
    this.#write(this.#count, count);
    this.#write(this.#clear, words.clear);
    this.#clear.hidden = state.extra.length === 0 && sameValue(state.groups, state.value, state.start);
    this.#panel.hidden = !state.open;
    this.#panel.setAttribute("aria-label", state.name);
    for (const group of state.groups) {
      const row = this.#rows.querySelector<HTMLElement>(`.f-row[data-group="${CSS.escape(group.id)}"]`);
      if (row !== null) this.#paintRow(row, group, state);
    }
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
    row.id = `f-group-${index}`;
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
      if (group.find === true) {
        const none = this.#el("span", "f-none");
        none.setAttribute("role", "status");
        options.prepend(this.#find(group, language, words));
        options.append(none);
      }
      options.append(more);
    }
    if (group.options.length > 0) body.append(options);
    if (group.range !== undefined) body.append(...this.#range(group, index, language, words));
    row.append(name, body);
    return row;
  }

  #find(group: FilterGroup, language: Language, words: FilterWords): HTMLInputElement {
    const box = this.#el("input", "f-find", "find");
    box.type = "search";
    box.autocomplete = "off";
    box.value = this.#found.get(group.id) ?? "";
    box.placeholder = words.find;
    box.dataset.key = `${group.id}\nfind`;
    box.setAttribute("aria-label", `${groupLabel(group, language)}: ${words.find}`);
    const draw = (): void => {
      this.#found.set(group.id, box.value);
      if (this.#state !== undefined) this.paint(this.#state);
    };
    box.addEventListener("input", draw);
    box.addEventListener("keydown", (event) => {
      // Escape empties the box first, and then closes the panel.
      if (event.key !== "Escape" || box.value === "") return;
      event.preventDefault();
      event.stopPropagation();
      box.value = "";
      draw();
    });
    return box;
  }

  /** The last row: a button for each folded group, which shows and hides that group's own row. */
  #foldedRow(groups: readonly FilterGroup[], state: PanelState): HTMLElement {
    const row = this.#el("div", "f-row", "row");
    const name = this.#el("span", "f-name", undefined, state.words.moreFilters);
    name.id = "f-folded";
    row.setAttribute("role", "group");
    row.setAttribute("aria-labelledby", name.id);
    const options = this.#el("div", "f-options");
    for (const group of groups) {
      const button = this.#button("f-fold", "fold");
      button.dataset.fold = group.id;
      button.dataset.key = `${group.id}\nfold`;
      button.setAttribute("aria-controls", `f-group-${state.groups.indexOf(group)}`);
      button.addEventListener("click", () => {
        this.#unfolded = this.#unfolded === group.id ? "" : group.id;
        if (this.#state !== undefined) this.paint(this.#state);
      });
      options.append(button);
    }
    const body = this.#el("div", "f-body");
    body.append(options);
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
    if (group.folded === true) {
      const chosen = state.value[group.id] ?? [];
      const open = this.#unfolded === group.id;
      row.hidden = !open;
      const names = chosenText(group, chosen, state.language);
      const fold = this.#rows.querySelector<HTMLButtonElement>(`.f-fold[data-fold="${CSS.escape(group.id)}"]`);
      if (fold !== null) {
        this.#write(fold, groupLabel(group, state.language) + (names === "" ? "" : `: ${names}`));
        fold.setAttribute("aria-expanded", String(open));
        fold.classList.toggle("on", chosen.length > 0);
      }
    }
    // Rows nobody can see are drawn when they open: a page may have thousands of options.
    if (state.open && !row.hidden) this.#paintOptions(row, group, state);
    if (group.range === undefined) return;
    this.#paintRange(row, group, state);
  }

  #paintOptions(row: HTMLElement, group: FilterGroup, state: PanelState): void {
    const chosen = state.value[group.id] ?? [];
    const counts = state.counts[group.id];
    const limit = group.limit ?? LIMIT;
    const expanded = this.#expanded.has(group.id);
    const text = group.options.length > limit && group.find === true ? (this.#found.get(group.id) ?? "").trim() : "";
    const matching = text === "" ? undefined : new Set(group.options.filter((option) => optionMatches(option, text)).map((option) => option.value));
    let folded = 0;
    let shown = 0;
    this.#ordered(row, group, counts).forEach((button, at) => {
      const value = button.dataset.value ?? "";
      const on = chosen.includes(value);
      const count = counts === undefined ? undefined : (counts[value] ?? 0);
      button.setAttribute("aria-pressed", String(on));
      button.disabled = count === 0 && !on;
      const number = button.querySelector<HTMLElement>(".f-n");
      if (count === undefined) number?.remove();
      else if (number === null) button.append(this.#el("span", "f-n", undefined, String(count)));
      else this.#write(number, String(count));
      button.hidden = matching === undefined ? !expanded && at >= limit && !on : !matching.has(value);
      if (button.hidden) folded += 1;
      else shown += 1;
    });
    const none = row.querySelector<HTMLElement>(".f-none");
    if (none !== null) none.textContent = text !== "" && shown === 0 ? state.words.noOption : "";
    const more = row.querySelector<HTMLButtonElement>(".f-more");
    if (more !== null) {
      this.#write(more, expanded ? state.words.less : fill(state.words.more, folded));
      more.setAttribute("aria-expanded", String(expanded));
      more.hidden = text !== "" || (!expanded && folded === 0);
    }
  }

  #paintRange(row: HTMLElement, group: FilterGroup, state: PanelState): void {
    const chosen = state.value[group.id] ?? [];
    const problem = this.#problems.get(group.id);
    const error = row.querySelector<HTMLElement>(".f-error");
    const said = problem === undefined ? "" : problem === "order" ? state.words.badOrder : problem === "digits" ? fill(state.words.badDigits, group.range?.digits ?? 0) : state.words.badNumber;
    if (error !== null) {
      this.#write(error, said);
      error.hidden = said === "";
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

  /** The group's option buttons in the order they are shown. They move only when that order has changed, and the focus stays where it was. */
  #ordered(row: HTMLElement, group: FilterGroup, counts: Readonly<Record<string, number>> | undefined): HTMLButtonElement[] {
    const buttons = [...row.querySelectorAll<HTMLButtonElement>(".f-option")];
    const order = optionOrder(group, counts);
    if (buttons.every((button, at) => button.dataset.value === order[at])) return buttons;
    const byValue = new Map(buttons.map((button) => [button.dataset.value ?? "", button]));
    const next = order.map((value) => byValue.get(value)).filter((button): button is HTMLButtonElement => button !== undefined);
    const focused = this.#focused();
    buttons[0]?.before(...next);
    if (focused !== null && row.contains(focused)) focused.focus({ preventScroll: true });
    return next;
  }

  #write(node: HTMLElement, text: string): void {
    if (node.textContent !== text) node.textContent = text;
  }

  #boxes(id: string): HTMLInputElement[] {
    return [...this.#rows.querySelectorAll<HTMLInputElement>(`.f-row[data-group="${CSS.escape(id)}"] .f-range input`)];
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
