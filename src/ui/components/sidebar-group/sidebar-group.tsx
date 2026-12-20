import { forwardRef } from "react";
import { cn } from "../../util";

import type { SidebarGroupProps } from "./type";

export const SidebarGroup = forwardRef<HTMLElement, SidebarGroupProps>(
  ({ label, children, className, ...props }, ref) => {
    return (
      <section ref={ref} aria-label={label} className={cn("flex flex-col gap-1", className)} {...props}>
        <h3 className="p-2 text-xs text-muted group-data-[collapsed=true]/sidebar:sr-only">{label}</h3>
        {children}
      </section>
    );
  },
);
SidebarGroup.displayName = "SidebarGroup";
