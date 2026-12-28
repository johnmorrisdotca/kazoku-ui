"use client";

import { DropdownMenu as Radix } from "radix-ui";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Button } from "./Button.tsx";
import { cx } from "./cx.ts";

export interface MenuProps {
  /** The words on the button that opens the menu, which also gets a small arrow. Or your own button. */
  trigger: string | ReactElement;
  /** Which edge of the button the menu lines up with. */
  align?: "start" | "center" | "end";
  className?: string;
  /** `MenuItem`s, with a `MenuLine` between groups. */
  children: ReactNode;
}

/** A menu under a button. The arrow keys, Home, End and typing a letter move through it. Escape closes it. */
export function Menu({ trigger, align = "start", className, children }: MenuProps) {
  return (
    <Radix.Root>
      <Radix.Trigger asChild>
        {typeof trigger === "string" ? <Button>{trigger}<svg className="kr-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></Button> : trigger}
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content className={cx("kr-float kr-menu", className)} align={align} sideOffset={6} collisionPadding={8}>{children}</Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}

/** One line of a `Menu`. `onSelect` runs when it is chosen; `asChild` makes it a link. */
export function MenuItem({ danger, className, ...rest }: { danger?: boolean } & ComponentProps<typeof Radix.Item>) {
  return <Radix.Item data-danger={danger ? "" : undefined} className={cx("kr-option", className)} {...rest} />;
}

/** A line between two groups of a `Menu`. */
export function MenuLine() {
  return <Radix.Separator className="kr-menu-line" />;
}
