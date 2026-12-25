import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { TableHeaderProps } from "./type";

export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <thead
        ref={ref}
        className={cn(resolveLoadingClass(loading), "border-b border-border", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

TableHeader.displayName = "TableHeader";
