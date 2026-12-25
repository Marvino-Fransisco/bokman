"use client";

import { Icon } from "../icon";
import { Dialog as DialogPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { useDragToClose, useOpen } from "./hook";
import { SkeletonText } from "../skeleton-text";
import type { SheetProps } from "./type";
import { sheetHandleVariants, sheetVariants } from "./variants";

export const Sheet = forwardRef<HTMLDivElement, SheetProps>((properties, ref) => {
  const { title, description, trigger, open, defaultOpen, onOpenChange, side = "right", ...rest } = properties;
  const { loading, className, radius, children, ...props } = rest;
  const [isOpen, setOpen] = useOpen({ open, defaultOpen, onOpenChange });
  const drag = useDragToClose(side, () => setOpen(false));
  const describedBy = description ? {} : { "aria-describedby": undefined };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-ui-fade-in bg-primary/40 data-[state=closed]:animate-ui-fade-out" />
        <DialogPrimitive.Content
          ref={ref}
          className={cn(sheetVariants({ radius, side }), className)}
          aria-busy={loading || undefined}
          {...describedBy}
          {...props}
        >
          <div aria-hidden data-sheet-handle className={sheetHandleVariants({ side })} {...drag}>
            <span className="bg-muted/40 transition-colors group-hover:bg-muted/70 group-active:bg-primary" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
            <div className="flex flex-col gap-1 pr-8">
              <DialogPrimitive.Title className="text-lg font-semibold">{title}</DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="text-sm text-muted">{description}</DialogPrimitive.Description>
              )}
            </div>
            {loading ? <SkeletonText radius={radius} lines={6} /> : children}
          </div>
          <DialogPrimitive.Close
            aria-label="Close"
            className="ui-press absolute top-4 right-4 ui-target grid place-items-center cursor-pointer p-1 outline-none hover:bg-light focus-visible:ring-1 focus-visible:ring-primary"
          >
            <Icon name="x" size={16} />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
});

Sheet.displayName = "Sheet";
