"use client";

import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { AlertDialogProps } from "./type";
import { alertDialogVariants } from "./variants";

export const AlertDialog = forwardRef<HTMLDivElement, AlertDialogProps>(
  (
    { title, description, trigger, open, defaultOpen, onOpenChange, size, className, radius, children, ...props },
    ref,
  ) => {
    return (
      <AlertDialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        {trigger && <AlertDialogPrimitive.Trigger asChild>{trigger}</AlertDialogPrimitive.Trigger>}
        <AlertDialogPrimitive.Portal>
          <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 animate-ui-fade-in bg-foreground/40 data-[state=closed]:animate-ui-fade-out" />
          <AlertDialogPrimitive.Content
            ref={ref}
            className={cn(alertDialogVariants({ radius, size }), className)}
            {...props}
          >
            <div className="flex flex-col gap-1">
              <AlertDialogPrimitive.Title className="text-lg font-semibold">{title}</AlertDialogPrimitive.Title>
              <AlertDialogPrimitive.Description className="text-sm text-muted-foreground">
                {description}
              </AlertDialogPrimitive.Description>
            </div>
            <div className="flex flex-wrap justify-end gap-2">{children}</div>
          </AlertDialogPrimitive.Content>
        </AlertDialogPrimitive.Portal>
      </AlertDialogPrimitive.Root>
    );
  },
);

AlertDialog.displayName = "AlertDialog";
