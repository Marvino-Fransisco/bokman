import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { SidebarGroupProps } from "./type";

export const SidebarGroup = forwardRef<HTMLElement, SidebarGroupProps>(
  ({ loading, label, children, className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        aria-label={label}
        className={cn(resolveLoadingClass(loading), "flex flex-col gap-1", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <h3 className="truncate p-2 text-xs text-muted transition-[opacity,visibility] duration-200 ease-out group-data-[collapsed=true]/sidebar:invisible group-data-[collapsed=true]/sidebar:opacity-0 motion-reduce:transition-none">{label}</h3>
        {children}
      </section>
    );
  },
);
SidebarGroup.displayName = "SidebarGroup";
