"use client";

import { ScrollArea as ScrollAreaPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { ORIENTATIONS } from "./constants";
import type { ScrollAreaProps } from "./type";
import { scrollbarVariants } from "./variants";

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, label, children, ...props }, ref) => {
    return (
      <ScrollAreaPrimitive.Root ref={ref} className={cn("relative overflow-hidden", className)} {...props}>
        <ScrollAreaPrimitive.Viewport
          role="region"
          aria-label={label}
          tabIndex={0}
          className="size-full max-h-[inherit] rounded-[inherit] outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {children}
        </ScrollAreaPrimitive.Viewport>
        {ORIENTATIONS.map((orientation) => (
          <ScrollAreaPrimitive.Scrollbar
            key={orientation}
            orientation={orientation}
            className={scrollbarVariants({ orientation })}
          >
            <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-muted-foreground/40 transition-colors hover:bg-muted-foreground/70 active:bg-muted-foreground" />
          </ScrollAreaPrimitive.Scrollbar>
        ))}
        <ScrollAreaPrimitive.Corner />
      </ScrollAreaPrimitive.Root>
    );
  },
);

ScrollArea.displayName = "ScrollArea";
