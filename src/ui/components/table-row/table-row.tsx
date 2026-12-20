import { forwardRef } from "react";
import { cn } from "../../util";
import type { TableRowProps } from "./type";

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, selected = false, ...props }, ref) => {
    return (
      <tr
        ref={ref}
        data-selected={selected || undefined}
        className={cn(
          "border-b border-border transition-colors [tbody>&]:hover:bg-muted/60",
          "data-selected:bg-muted",
          className,
        )}
        {...props}
      />
    );
  },
);

TableRow.displayName = "TableRow";
