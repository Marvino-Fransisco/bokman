"use client";

import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { useDragToClose, useOpen } from "./hook";
import type { SheetProps } from "./type";
import { sheetHandleVariants, sheetVariants } from "./variants";

export const Sheet = forwardRef<HTMLDivElement, SheetProps>((properties, ref) => {
  const { title, description, trigger, open, defaultOpen, onOpenChange, side = "right", ...rest } = properties;
  const { className, children, ...props } = rest;
  const [isOpen, setOpen] = useOpen({ open, defaultOpen, onOpenChange });
  const drag = useDragToClose(side, () => setOpen(false));
  const describedBy = description ? {} : { "aria-describedby": undefined };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-ui-fade-in bg-foreground/40 data-[state=closed]:animate-ui-fade-out" />
        <DialogPrimitive.Content
          ref={ref}
          className={cn(sheetVariants({ side }), className)}
          {...describedBy}
          {...props}
        >
          <div aria-hidden data-sheet-handle className={sheetHandleVariants({ side })} {...drag}>
            <span className="rounded-full bg-muted-foreground/40 transition-colors group-hover:bg-muted-foreground/70 group-active:bg-foreground" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
            <div className="flex flex-col gap-1 pr-8">
              <DialogPrimitive.Title className="text-lg font-semibold">{title}</DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="text-sm text-muted-foreground">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            {children}
          </div>
          <DialogPrimitive.Close
            aria-label="Close"
            className="ui-press absolute top-4 right-4 cursor-pointer rounded-md p-1 outline-none hover:bg-accent focus-visible:ring-1 focus-visible:ring-ring"
          >
            <X size={16} />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
});

Sheet.displayName = "Sheet";
