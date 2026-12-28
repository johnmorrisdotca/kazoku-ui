import type { InputHTMLAttributes, Ref } from "react";
import { cx } from "./cx.ts";

/** A text field. Put it in a `<label>`, or give it an `aria-label`. */
export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  return <input className={cx("kr-field", className)} {...rest} />;
}
