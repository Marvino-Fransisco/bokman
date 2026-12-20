import { forwardRef } from "react";
import { cn } from "../../util";

import type { SidebarHeaderProps } from "./type";

export const SidebarHeader = forwardRef<HTMLDivElement, SidebarHeaderProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("p-2 group-data-[collapsed=true]/sidebar:hidden", className)} {...props} />;
});
SidebarHeader.displayName = "SidebarHeader";
