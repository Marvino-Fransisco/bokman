"use client";

import { Toggle as TogglePrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { ToggleProps } from "./type";
import { toggleVariants } from "./variants";

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  ({ loading, className, radius, variant, size, ...props }, ref) => {
    return (
      <TogglePrimitive.Root
        ref={ref}
        className={cn(resolveLoadingClass(loading), toggleVariants({ radius, variant, size }), className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

Toggle.displayName = "Toggle";
