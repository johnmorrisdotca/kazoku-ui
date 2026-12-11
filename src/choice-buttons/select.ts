// choiceFromSelect: puts the choice buttons where a <select> is. The select stays in the page, hidden, so a form still sends it and the page's own code still reads it; the two are kept the same.
import { type ChoiceOption, EVENT, type Layout, TAG } from "./choices.ts";

export interface ChoiceFromSelectOptions {
  /** SVG markup by option value. The page owns the markup; see the guide. */
  icons?: Record<string, string>;
  /** `row` (the default) or `tiles`. */
  layout?: Layout;
  /** Keep the choice in the address: `true` for the select's `name` (or `choice`), or the key to use. */
  address?: boolean | string;
  /** The group's name. By default the select's `aria-label`, else the text of its <label>, else "Choice" or 選択. */
  label?: string;
  /** `en` or `ja` for these buttons; by default they follow the page. */
  lang?: string;
}

/**
 * Replaces a <select> with `<kazoku-choice-buttons>` and returns the element. Each `<option>` becomes a button (the text is the English label and `data-label-ja` the Japanese one); an option with
 * no value, such as a "Choose..." placeholder, or a disabled or hidden one, is left out. The select is hidden and its value follows the buttons (it gets `input` and `change` events when the reader
 * chooses, so existing listeners keep working); setting `select.value` in script does not move the buttons: set `element.value` instead, or dispatch a `change` event on the select. The tag must be
 * defined first (`import "@johnmorrisdotca/kazoku-ui/choice-buttons/define"`); it throws if it is not.
 */
export function choiceFromSelect(select: HTMLSelectElement, options: ChoiceFromSelectOptions = {}): HTMLElement {
  if (select.ownerDocument.defaultView?.customElements.get(TAG) === undefined) {
    throw new Error(`<${TAG}> is not defined: import "@johnmorrisdotca/kazoku-ui/choice-buttons/define" first`);
  }
  const list: ChoiceOption[] = [...select.options]
    .filter((option) => option.value !== "" && !option.disabled && !option.hidden)
    .map((option) => {
      const found: ChoiceOption = { value: option.value, label: option.textContent?.trim() || option.value };
      const ja = option.getAttribute("data-label-ja");
      if (ja) found.labelJa = ja;
      return found;
    });
  const element = select.ownerDocument.createElement(TAG) as HTMLElement & { options: ChoiceOption[]; icons: Record<string, string>; value: string };
  const own = select.labels?.[0]?.textContent?.trim();
  const label = options.label ?? (select.getAttribute("aria-label") || own || undefined);
  if (label) element.setAttribute("label", label);
  if (own) element.setAttribute("no-label", "");
  if (options.layout) element.setAttribute("layout", options.layout);
  if (options.lang) element.setAttribute("lang", options.lang);
  if (select.name) element.setAttribute("name", select.name);
  if (options.address) {
    element.setAttribute("address", "");
    if (typeof options.address === "string") element.setAttribute("address-key", options.address);
  }
  element.options = list;
  if (options.icons) element.icons = options.icons;
  if (list.some((option) => option.value === select.value)) element.setAttribute("value", select.value);
  select.after(element);
  select.hidden = true;
  const follow = (): void => {
    if (list.some((option) => option.value === select.value)) element.value = select.value;
  };
  select.addEventListener("change", follow);
  element.addEventListener(EVENT, (event) => {
    const { value, reason } = (event as CustomEvent<{ value: string; reason: string }>).detail;
    if (select.value === value) return;
    select.value = value;
    if (reason === "user") {
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  return element;
}
