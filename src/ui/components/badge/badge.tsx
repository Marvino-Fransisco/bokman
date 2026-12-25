import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { BadgeProps } from "./type";
import { badgeVariants } from "./variants";

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ loading, className, radius, variant, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(resolveLoadingClass(loading), badgeVariants({ radius, variant }), className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

Badge.displayName = "Badge";
