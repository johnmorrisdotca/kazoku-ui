"use client";

import { Switch as Radix } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx.ts";

/** An on and off switch with its words. The words can be pressed too. */
export function Switch({ children, className, ...rest }: { children: ReactNode } & ComponentProps<typeof Radix.Root>) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Radix draws the switch, a button that the label names
    <label className={cx("kr-switch", className)}>
      <Radix.Root className="kr-switch-track" {...rest}><Radix.Thumb className="kr-switch-thumb" /></Radix.Root>
      <span>{children}</span>
    </label>
  );
}
