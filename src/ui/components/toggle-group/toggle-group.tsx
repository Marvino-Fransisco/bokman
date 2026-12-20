"use client";

import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { ToggleGroupContext } from "./context";
import type { ToggleGroupProps } from "./type";

export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(
  ({ className, radius, variant, size, ...props }, ref) => {
    return (
      <ToggleGroupContext.Provider value={{ variant, size, radius }}>
        <ToggleGroupPrimitive.Root
          ref={ref}
          className={cn("inline-flex flex-wrap gap-1 data-[orientation=vertical]:flex-col", className)}
          {...props}
        />
      </ToggleGroupContext.Provider>
    );
  },
);

ToggleGroup.displayName = "ToggleGroup";
