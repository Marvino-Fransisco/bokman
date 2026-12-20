"use client";

import { Separator as SeparatorPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { SeparatorProps } from "./type";

export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(({ className, ...props }, ref) => {
  return (
    <SeparatorPrimitive.Root
      ref={ref}
      className={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  );
});

Separator.displayName = "Separator";
