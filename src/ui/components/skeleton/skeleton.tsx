import { forwardRef } from "react";
import { cn } from "../../util";
import type { SkeletonProps } from "./type";

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("animate-pulse rounded-md bg-muted-foreground/20 motion-reduce:animate-none", className)}
      {...props}
    />
  );
});

Skeleton.displayName = "Skeleton";
