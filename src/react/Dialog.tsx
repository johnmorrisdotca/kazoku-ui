"use client";

import { Dialog as Radix } from "radix-ui";
import { useRef, type ReactNode } from "react";
import { cx } from "./cx.ts";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The dialog's name. A screen reader reads it first. */
  title: string;
  /** A line under the title. */
  description?: string;
  /** The buttons at the bottom, with the main one last. */
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** A box over the page. Tab stays inside it. Escape or a press outside closes it, and the focus goes back to where it was. */
export function Dialog({ open, onOpenChange, title, description, actions, className, children }: DialogProps) {
  // Radix gives the focus back to its own trigger. This dialog is opened from the page's state, so it remembers what had the focus.
  const before = useRef<HTMLElement | null>(null);
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal>
        <Radix.Overlay className="kr-overlay" />
        <Radix.Content
          className={cx("kr-dialog", className)}
          onOpenAutoFocus={() => { before.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; }}
          onCloseAutoFocus={(event) => { event.preventDefault(); before.current?.focus(); }}
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          <Radix.Title className="kr-dialog-title">{title}</Radix.Title>
          {description ? <Radix.Description className="kr-dialog-note">{description}</Radix.Description> : null}
          {children}
          {actions ? <div className="kr-dialog-actions">{actions}</div> : null}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
