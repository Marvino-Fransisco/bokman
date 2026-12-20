import { forwardRef } from "react";
import { cn } from "../../util";
import type { BadgeProps } from "./type";
import { badgeVariants } from "./variants";

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(({ className, radius, variant, ...props }, ref) => {
  return <span ref={ref} className={cn(badgeVariants({ radius, variant }), className)} {...props} />;
});

Badge.displayName = "Badge";
