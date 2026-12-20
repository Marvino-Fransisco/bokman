import { forwardRef } from "react";
import { cn } from "../../util";

import type { SidebarFooterProps } from "./type";

export const SidebarFooter = forwardRef<HTMLDivElement, SidebarFooterProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("p-2 group-data-[collapsed=true]/sidebar:hidden", className)} {...props} />;
});
SidebarFooter.displayName = "SidebarFooter";
