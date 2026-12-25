import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { SidebarFooterProps } from "./type";

export const SidebarFooter = forwardRef<HTMLDivElement, SidebarFooterProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "p-2 group-data-[collapsed=true]/sidebar:hidden", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
SidebarFooter.displayName = "SidebarFooter";
