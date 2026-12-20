import { forwardRef } from "react";
import { cn } from "../../util";
import type { TableHeaderProps } from "./type";

export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(({ className, ...props }, ref) => {
  return <thead ref={ref} className={cn("border-b border-border", className)} {...props} />;
});

TableHeader.displayName = "TableHeader";
