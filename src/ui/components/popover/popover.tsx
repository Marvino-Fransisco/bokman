"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { SkeletonText } from "../skeleton-text";
import type { PopoverProps } from "./type";

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(
  (
    { label, trigger, open, defaultOpen, onOpenChange, loading, className, radius, sideOffset = 4, children, ...props },
    ref,
  ) => {
    return (
      <PopoverPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            ref={ref}
            aria-label={label}
            sideOffset={sideOffset}
            className={cn(
              "z-50 w-72 max-w-[min(calc(100vw-2rem),var(--radix-popover-content-available-width))] max-h-(--radix-popover-content-available-height) overflow-auto border border-border bg-base p-4 text-sm text-primary shadow-md outline-none",
              "origin-(--radix-popover-content-transform-origin) animate-ui-pop-in data-[state=closed]:animate-ui-pop-out",
              radiusVariants({ radius }),
              className,
            )}
            aria-busy={loading || undefined}
            {...props}
          >
            {loading ? <SkeletonText radius={radius} /> : children}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);

Popover.displayName = "Popover";
