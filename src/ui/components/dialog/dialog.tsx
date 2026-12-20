"use client";

import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { DialogProps } from "./type";
import { dialogVariants } from "./variants";

export const Dialog = forwardRef<HTMLDivElement, DialogProps>(
  (
    { title, description, trigger, open, defaultOpen, onOpenChange, size, className, radius, children, ...props },
    ref,
  ) => {
    const describedBy = description ? {} : { "aria-describedby": undefined };

    return (
      <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-ui-fade-in bg-foreground/40 data-[state=closed]:animate-ui-fade-out" />
          <DialogPrimitive.Content
            ref={ref}
            className={cn(dialogVariants({ radius, size }), className)}
            {...describedBy}
            {...props}
          >
            <div className="flex flex-col gap-1 pr-8">
              <DialogPrimitive.Title className="text-lg font-semibold">{title}</DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="text-sm text-muted-foreground">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            {children}
            <DialogPrimitive.Close
              aria-label="Close"
              className="absolute top-4 right-4 ui-press cursor-pointer p-1 outline-none hover:bg-accent focus-visible:ring-1 focus-visible:ring-ring"
            >
              <X size={16} />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  },
);

Dialog.displayName = "Dialog";
