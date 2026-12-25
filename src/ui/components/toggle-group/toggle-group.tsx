"use client";

import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { ToggleGroupContext } from "./context";
import type { ToggleGroupProps } from "./type";

export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(
  ({ loading, className, radius, variant, size, ...props }, ref) => {
    return (
      <ToggleGroupContext.Provider value={{ variant, size, radius }}>
        <ToggleGroupPrimitive.Root
          ref={ref}
          className={cn(
            resolveLoadingClass(loading),
            "inline-flex flex-wrap gap-1 data-[orientation=vertical]:flex-col",
            className,
          )}
          {...resolveLoading(loading)}
          {...props}
        />
      </ToggleGroupContext.Provider>
    );
  },
);

ToggleGroup.displayName = "ToggleGroup";
