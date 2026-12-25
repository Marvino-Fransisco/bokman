import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { TableProps } from "./type";

export const Table = forwardRef<HTMLTableElement, TableProps>(({ loading, className, ...props }, ref) => {
  return (
    <div className="relative w-full overflow-x-auto">
      <table
        ref={ref}
        className={cn(resolveLoadingClass(loading), "w-full border-collapse text-left text-sm", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    </div>
  );
});

Table.displayName = "Table";
