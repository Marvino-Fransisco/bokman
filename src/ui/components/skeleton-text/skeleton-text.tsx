import { forwardRef } from "react";
import { radiusVariants } from "../../common/radius/variants";
import { cn } from "../../util";
import { DEFAULT_LINES, LINE_WIDTHS } from "./constants";
import type { SkeletonTextProps } from "./type";

export const SkeletonText = forwardRef<HTMLDivElement, SkeletonTextProps>(
  ({ lines = DEFAULT_LINES, radius, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="status"
        aria-label="Loading"
        className={cn("ui-stagger flex w-full min-w-24 flex-col gap-2", className)}
        {...props}
      >
        {Array.from({ length: Math.max(1, lines) }, (_, index) => (
          <span
            key={index}
            className={cn(
              "ui-skeleton block h-3.5",
              index === lines - 1 && lines > 1 ? "w-1/2" : LINE_WIDTHS[index % LINE_WIDTHS.length],
              radiusVariants({ radius }),
            )}
          />
        ))}
      </div>
    );
  },
);

SkeletonText.displayName = "SkeletonText";
