import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { StatLabelProps } from "./type";

export const StatLabel = forwardRef<HTMLDivElement, StatLabelProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "text-sm text-muted", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
StatLabel.displayName = "StatLabel";
