import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { StatValueProps } from "./type";

export const StatValue = forwardRef<HTMLDivElement, StatValueProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "text-2xl font-semibold tabular-nums", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
StatValue.displayName = "StatValue";
