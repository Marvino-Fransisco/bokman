import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { SidebarHeaderProps } from "./type";

export const SidebarHeader = forwardRef<HTMLDivElement, SidebarHeaderProps>(
  ({ loading, children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          resolveLoadingClass(loading),
          "grid-rows-[1fr] grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-out group-data-[collapsed=true]/sidebar:invisible group-data-[collapsed=true]/sidebar:grid-rows-[0fr] group-data-[collapsed=true]/sidebar:opacity-0 motion-reduce:transition-none",
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        <div className={cn("min-h-0 truncate p-2", className)}>{children}</div>
      </div>
    );
  },
);
SidebarHeader.displayName = "SidebarHeader";
