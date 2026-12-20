"use client";

import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { BreadcrumbItemProps } from "./type";
import { breadcrumbItemVariants } from "./variants";

export const BreadcrumbItem = forwardRef<HTMLAnchorElement, BreadcrumbItemProps>(
  ({ className, radius, current = false, asChild = false, ...props }, ref) => {
    const Element = asChild ? Slot.Root : "a";

    return (
      <li className="group inline-flex items-center gap-1.5">
        <Element
          ref={ref}
          aria-current={current ? "page" : undefined}
          className={cn(breadcrumbItemVariants({ radius, current }), className)}
          {...props}
        />
        <ChevronRight size={14} aria-hidden className="text-muted-foreground group-last:hidden" />
      </li>
    );
  },
);

BreadcrumbItem.displayName = "BreadcrumbItem";
