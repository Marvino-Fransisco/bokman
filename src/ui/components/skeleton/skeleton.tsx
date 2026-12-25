import { forwardRef } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import type { SkeletonProps } from "./type";

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(({ className, radius, ...props }, ref) => {
  return <div ref={ref} className={cn("ui-skeleton", radiusVariants({ radius }), className)} {...props} />;
});

Skeleton.displayName = "Skeleton";
