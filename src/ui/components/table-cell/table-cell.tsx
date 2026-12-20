import { forwardRef } from "react";
import { cn } from "../../util";
import type { TableCellProps } from "./type";

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(({ className, ...props }, ref) => {
  return <td ref={ref} className={cn("px-3 py-2 align-middle tabular-nums", className)} {...props} />;
});

TableCell.displayName = "TableCell";
