import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { TableRowProps } from "./type";

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ loading, className, selected = false, ...props }, ref) => {
    return (
      <tr
        ref={ref}
        data-selected={selected || undefined}
        className={cn(
          resolveLoadingClass(loading),
          "border-b border-border transition-colors [tbody>&]:hover:bg-light/60",
          "data-selected:bg-light",
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

TableRow.displayName = "TableRow";
