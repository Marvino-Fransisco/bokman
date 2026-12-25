"use client";

import { Slot } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { ContainerProps } from "./type";
import { containerVariants } from "./variants";

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ loading, asChild = false, className, size, gutter, align, ...props }, ref) => {
    const Element = asChild ? Slot.Root : "div";

    return (
      <Element
        data-container=""
        ref={ref}
        className={cn(resolveLoadingClass(loading), containerVariants({ size, gutter, align }), className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

Container.displayName = "Container";
