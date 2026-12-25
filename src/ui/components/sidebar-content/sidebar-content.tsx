import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { SidebarContentProps } from "./type";

export const SidebarContent = forwardRef<HTMLDivElement, SidebarContentProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "min-h-0 flex-1 overflow-y-auto", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
SidebarContent.displayName = "SidebarContent";
