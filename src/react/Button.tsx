"use client";

import { Slot } from "radix-ui";
import type { ButtonHTMLAttributes, Ref } from "react";
import { cx } from "./cx.ts";

/** The looks of a button. A page has one `primary`. */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "link" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `secondary` is the default. `ghost` has no border until it is pointed at, `link` looks like a link, and `danger` is for something that cannot be undone. */
  variant?: ButtonVariant;
  /** `sm` is lower, for a row of a table. Both are 44 px high for a finger. */
  size?: "md" | "sm";
  /** The button is working: it cannot be pressed, and it shows a spinner. */
  busy?: boolean;
  /** Gives the one child (a link, for example) the look of the button: `<Button asChild><a href="/x">Go</a></Button>`. */
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** A button. One that shows only an icon needs an `aria-label`. */
export function Button({ variant = "secondary", size = "md", busy, asChild, className, disabled, type, children, ...rest }: ButtonProps) {
  const Part = asChild ? Slot.Root : "button";
  const off = disabled || busy;
  return (
    <Part
      data-variant={variant}
      data-size={size}
      aria-busy={busy || undefined}
      {...(asChild ? { "aria-disabled": off || undefined } : { type: type ?? "button", disabled: off })}
      {...rest}
      className={cx("kr-button", className)}
    >
      {children}
    </Part>
  );
}
