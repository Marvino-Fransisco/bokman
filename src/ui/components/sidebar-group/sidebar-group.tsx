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
        <h3
          className={cn(
            "h-8 truncate p-2 text-xs text-muted transition-[height,padding,opacity,visibility] duration-200 ease-out motion-reduce:transition-none",
            "group-data-[collapsed=true]/sidebar:invisible group-data-[collapsed=true]/sidebar:h-0 group-data-[collapsed=true]/sidebar:py-0 group-data-[collapsed=true]/sidebar:opacity-0",
          )}
        >
          {label}
        </h3>
        {children}
      </section>
    );
  },
);
SidebarGroup.displayName = "SidebarGroup";
