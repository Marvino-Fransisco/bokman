import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { TableBodyProps } from "./type";

export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <tbody
        ref={ref}
        className={cn(resolveLoadingClass(loading), "[&>tr:last-child]:border-b-0", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

TableBody.displayName = "TableBody";
