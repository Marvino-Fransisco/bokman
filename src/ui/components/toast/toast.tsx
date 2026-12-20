"use client";

import { X } from "lucide-react";
import { Toast as ToastPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { buttonVariants } from "../button";
import type { ToastProps } from "./type";
import { toastVariants } from "./variants";

export const Toast = forwardRef<HTMLLIElement, ToastProps>(
  ({ className, radius, variant, title, description, action, ...props }, ref) => {
    return (
      <ToastPrimitive.Root ref={ref} className={cn(toastVariants({ radius, variant }), className)} {...props}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <ToastPrimitive.Title className="font-medium">{title}</ToastPrimitive.Title>
          {description && (
            <ToastPrimitive.Description className="text-muted-foreground">{description}</ToastPrimitive.Description>
          )}
        </div>
        {action && (
          <ToastPrimitive.Action
            altText={action.label}
            onClick={action.onSelect}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {action.label}
          </ToastPrimitive.Action>
        )}
        <ToastPrimitive.Close
          aria-label="Dismiss"
          className="ui-press cursor-pointer p-1 text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-1 focus-visible:ring-ring"
        >
          <X size={14} />
        </ToastPrimitive.Close>
      </ToastPrimitive.Root>
    );
  },
);

Toast.displayName = "Toast";
