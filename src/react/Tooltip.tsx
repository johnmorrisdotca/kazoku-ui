"use client";

import { Tooltip as Radix } from "radix-ui";
import type { ReactElement, ReactNode } from "react";

export interface TooltipProps {
  /** The words of the tip. */
  content: ReactNode;
  /** The one element the tip is about: a button or a link. */
  children: ReactElement;
  side?: "top" | "bottom" | "left" | "right";
}

/** A short tip that opens when the pointer rests on an element, or when the keyboard reaches it. A finger does not open it, so it must not be the only place that says something. */
export function Tooltip({ content, children, side = "top" }: TooltipProps) {
  return (
    <Radix.Provider delayDuration={150}>
      <Radix.Root>
        <Radix.Trigger asChild>{children}</Radix.Trigger>
        <Radix.Portal><Radix.Content className="kr-float kr-tip" side={side} sideOffset={6} collisionPadding={8}>{content}</Radix.Content></Radix.Portal>
      </Radix.Root>
    </Radix.Provider>
  );
}
