import { forwardRef } from "react";
import { cn } from "../../util";
import type { TableProps } from "./type";

export const Table = forwardRef<HTMLTableElement, TableProps>(({ className, ...props }, ref) => {
  return (
    <div className="relative w-full overflow-x-auto">
      <table ref={ref} className={cn("w-full border-collapse text-left text-sm", className)} {...props} />
    </div>
  );
});

Table.displayName = "Table";
