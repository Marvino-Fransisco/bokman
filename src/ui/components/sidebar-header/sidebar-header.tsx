import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { SidebarHeaderProps } from "./type";

export const SidebarHeader = forwardRef<HTMLDivElement, SidebarHeaderProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "truncate p-2 transition-[opacity,visibility] duration-200 ease-out group-data-[collapsed=true]/sidebar:invisible group-data-[collapsed=true]/sidebar:opacity-0 motion-reduce:transition-none", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
SidebarHeader.displayName = "SidebarHeader";
