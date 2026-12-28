"use client";

import { Select as Radix } from "radix-ui";
import { cx } from "./cx.ts";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  /** The field's name for a screen reader. */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  /** Shown while nothing is chosen. */
  placeholder?: string;
  disabled?: boolean;
  /** The field's name in a form. */
  name?: string;
  className?: string;
}

/** One choice from a list that opens. The arrow keys, Home, End and typing a letter move through it, and Enter chooses. */
export function Select({ label, value, onValueChange, options, placeholder, disabled, name, className }: SelectProps) {
  return (
    <Radix.Root value={value} onValueChange={onValueChange} disabled={disabled} name={name}>
      <Radix.Trigger aria-label={label} className={cx("kr-field kr-select", className)}>
        <Radix.Value placeholder={placeholder ?? label} />
        <Radix.Icon asChild><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></Radix.Icon>
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content className="kr-float kr-select-list" position="popper" sideOffset={6} collisionPadding={8}>
          <Radix.Viewport>
            {options.map((one) => (
              <Radix.Item key={one.value} value={one.value} disabled={one.disabled} className="kr-option">
                <Radix.ItemText>{one.label}</Radix.ItemText>
                <Radix.ItemIndicator className="kr-tick" aria-hidden="true">✓</Radix.ItemIndicator>
              </Radix.Item>
            ))}
          </Radix.Viewport>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
