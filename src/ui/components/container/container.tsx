"use client";

import { Slot } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { ContainerProps } from "./type";
import { containerVariants } from "./variants";

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ asChild = false, className, size, gutter, align, ...props }, ref) => {
    const Element = asChild ? Slot.Root : "div";

    return (
      <Element
        data-container=""
        ref={ref}
        className={cn(containerVariants({ size, gutter, align }), className)}
        {...props}
      />
    );
  },
);

Container.displayName = "Container";
