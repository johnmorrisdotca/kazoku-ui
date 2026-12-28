"use client";

import { ToggleGroup as Radix } from "radix-ui";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { cx } from "./cx.ts";

interface Common {
  /** The group's name for a screen reader. */
  label: string;
  /** `segmented` is one tray with the chosen item raised; `chips` are separate buttons. One choice is segmented by default, and several are chips. */
  variant?: "segmented" | "chips";
  disabled?: boolean;
  /** With `type="single"`: pressing the chosen item turns it off, and `onValueChange` gets "". */
  deselectable?: boolean;
  className?: string;
  children: ReactNode;
}
export type ToggleGroupProps =
  | (Common & { type: "single"; value: string; onValueChange: (value: string) => void })
  | (Common & { type: "multiple"; value: string[]; onValueChange: (value: string[]) => void });

const Chosen = createContext<string | null>(null);

/** A row of choices: one (`type="single"`) or any number (`type="multiple"`). Tab goes to the row, and the arrow keys move inside it. */
export function ToggleGroup(props: ToggleGroupProps) {
  const { label, disabled, className, children } = props;
  const shared = {
    "aria-label": label,
    role: "group",
    disabled,
    "data-variant": props.variant ?? (props.type === "single" ? "segmented" : "chips"),
    className: cx("kr-group", className),
  };
  if (props.type === "multiple")
    return <Radix.Root type="multiple" value={props.value} onValueChange={props.onValueChange} {...shared}>{children}</Radix.Root>;
  const { value, onValueChange, deselectable } = props;
  return (
    <Chosen.Provider value={value}>
      <Radix.Root type="single" value={value} onValueChange={(next) => { if (next || deselectable) onValueChange(next); }} {...shared}>{children}</Radix.Root>
    </Chosen.Provider>
  );
}

/** One item of a `ToggleGroup`. */
export function ToggleItem({ value, className, ...rest }: ComponentProps<typeof Radix.Item>) {
  const chosen = useContext(Chosen);
  // Radix names a single choice a radio button. The family's other rows of choices are pressed buttons, so this one is too.
  const single = chosen === null ? {} : { role: undefined, "aria-checked": undefined, "aria-pressed": chosen === value };
  return <Radix.Item value={value} className={cx("kr-item", className)} {...single} {...rest} />;
}
