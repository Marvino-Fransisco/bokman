import { forwardRef } from "react";
import { cn } from "../../util";

import type { SidebarContentProps } from "./type";

export const SidebarContent = forwardRef<HTMLDivElement, SidebarContentProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("min-h-0 flex-1 overflow-y-auto", className)} {...props} />;
});
SidebarContent.displayName = "SidebarContent";
