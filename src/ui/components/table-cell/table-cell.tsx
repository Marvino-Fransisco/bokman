import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { TableCellProps } from "./type";

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(({ loading, className, ...props }, ref) => {
  return (
    <td
      ref={ref}
      className={cn(resolveLoadingClass(loading), "px-3 py-2 align-middle tabular-nums", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});

TableCell.displayName = "TableCell";
