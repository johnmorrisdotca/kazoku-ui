"use client";

import { Tabs as Radix } from "radix-ui";
import type { ComponentProps } from "react";
import { cx } from "./cx.ts";

/** Tabs: a `TabList` with a `Tab` for each view, and a `TabPanel` for each. The arrow keys move between the tabs. */
export function Tabs(props: ComponentProps<typeof Radix.Root>) {
  return <Radix.Root {...props} />;
}

/** The row of tabs. `label` is its name for a screen reader, and `stretch` shares the full width between the tabs. */
export function TabList({ label, stretch, className, ...rest }: { label: string; stretch?: boolean } & ComponentProps<typeof Radix.List>) {
  return <Radix.List aria-label={label} data-stretch={stretch ? "" : undefined} className={cx("kr-tabs", className)} {...rest} />;
}

/** One tab. */
export function Tab({ className, ...rest }: ComponentProps<typeof Radix.Trigger>) {
  return <Radix.Trigger className={cx("kr-tab", className)} {...rest} />;
}

/** What a tab shows. */
export function TabPanel({ className, ...rest }: ComponentProps<typeof Radix.Content>) {
  return <Radix.Content className={cx("kr-tab-panel", className)} {...rest} />;
}
