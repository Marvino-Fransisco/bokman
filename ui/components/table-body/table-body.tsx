import { forwardRef } from "react";
import { cn } from "../../util";
import type { TableBodyProps } from "./type";

export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(({ className, ...props }, ref) => {
  return <tbody ref={ref} className={cn("[&>tr:last-child]:border-b-0", className)} {...props} />;
});

TableBody.displayName = "TableBody";
