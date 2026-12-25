import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { StatProps } from "./type";

export const Stat = forwardRef<HTMLDivElement, StatProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "flex flex-col gap-1 text-primary", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
Stat.displayName = "Stat";
