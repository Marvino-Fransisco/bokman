import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { StatDescriptionProps } from "./type";

export const StatDescription = forwardRef<HTMLDivElement, StatDescriptionProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "text-xs text-muted", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
StatDescription.displayName = "StatDescription";
