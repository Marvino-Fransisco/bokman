"use client";

import { forwardRef } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { SORT_ICONS } from "./constants";
import type { TableHeadProps } from "./type";

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, radius, sort = "none", onSort, children, ...props }, ref) => {
    const Icon = SORT_ICONS[sort];

    return (
      <th
        ref={ref}
        scope="col"
        aria-sort={onSort ? sort : undefined}
        className={cn("px-3 py-2 align-middle font-medium text-muted-foreground", className)}
        {...props}
      >
        {onSort ? (
          <button
            type="button"
            onClick={onSort}
            className={cn(
              "ui-press -mx-1.5 inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-1 focus-visible:ring-ring",
              radiusVariants({ radius }),
            )}
          >
            {children}
            <Icon size={14} aria-hidden />
          </button>
        ) : (
          children
        )}
      </th>
    );
  },
);

TableHead.displayName = "TableHead";
