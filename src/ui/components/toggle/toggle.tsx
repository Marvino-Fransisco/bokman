"use client";

import { Toggle as TogglePrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { ToggleProps } from "./type";
import { toggleVariants } from "./variants";

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  ({ className, radius, variant, size, ...props }, ref) => {
    return (
      <TogglePrimitive.Root ref={ref} className={cn(toggleVariants({ radius, variant, size }), className)} {...props} />
    );
  },
);

Toggle.displayName = "Toggle";
