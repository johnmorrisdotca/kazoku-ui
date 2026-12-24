// Types for the arguments of the embed panel's callbacks, its event detail and the credit line. element.ts re-exports them.
import type { CreditPart } from "../shared/credit-parts.ts";

/** The argument passed to the page's `generate`, `preview`, `credits` and `note` functions. */
export interface EmbedContext {
  /** The tab: `html`, `module`, `react`, `vue`, `angular`, `svelte`, `iframe`, or one the page added. */
  kind: string;
  /** The selected width in pixels. */
  size: number;
  /** True when the text is for the picture beside the code, not for the user to copy. The page may then use a relative address so the preview works where the page is served. */
  preview: boolean;
}

/** What the `kazoku-embedchange` event carries in `detail`. */
export interface EmbedChangeDetail {
  kind: string;
  size: number;
  /** The picker's selection (an item's `id`), or an empty string without a built-in picker. */
  value: string;
  /** The current code to copy. */
  code: string;
  /** `init` (once, at startup), `kind` (a tab), `size` (a size button), `pick` (the picker) or `set` (a property or attribute). */
  reason: "init" | "kind" | "size" | "pick" | "set";
}

export type Text = string | ((context: EmbedContext) => string);


/**
 * The credit line: a string, a list of pieces (some of them links), or a function of the choices that returns either. If the function
 * returns anything else, no credit is shown.
 *
 * @example
 * ```ts
 * import type { Credits } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
 *
 * const credits: Credits = ({ kind }) => [`${kind}: `, { text: "MIT", href: "https://opensource.org/license/mit" }];
 * ```
 */
export type Credits = string | readonly CreditPart[] | ((context: EmbedContext) => string | readonly CreditPart[]);

export type { CreditPart };
