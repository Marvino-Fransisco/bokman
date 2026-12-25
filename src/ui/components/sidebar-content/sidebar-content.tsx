"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useIndicator } from "../../common/indicator/hook";
import { indicatorVariants } from "../../common/indicator/variants";
import type { SidebarContentProps } from "./type";

export const SidebarContent = forwardRef<HTMLDivElement, SidebarContentProps>(
  ({ loading, className, ...props }, ref) => {
    const list = useIndicator("[aria-current=page]", ref);

    return (
      <div
        ref={list}
        className={cn(resolveLoadingClass(loading), indicatorVariants({ resize: false }), "flex min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
SidebarContent.displayName = "SidebarContent";
