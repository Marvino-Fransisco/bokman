"use client";

import { Progress as ProgressPrimitive } from "radix-ui";
import { forwardRef, type CSSProperties } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { MAX } from "./constants";
import type { ProgressProps } from "./type";

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  ({ loading, className, radius, label, value = null, max = MAX, ...props }, ref) => {
    const share = value === null ? MAX : (value / max) * MAX;

    return (
      <ProgressPrimitive.Root
        ref={ref}
        aria-label={label}
        value={value}
        max={max}
        className={cn(
          resolveLoadingClass(loading),
          "h-1.5 w-full overflow-hidden bg-muted/30",
          radiusVariants({ radius }),
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        <ProgressPrimitive.Indicator
          style={{ "--progress": `${share - MAX}%` } as CSSProperties}
          className="size-full translate-x-(--progress) bg-primary transition-[translate] duration-300 ease-out data-[state=indeterminate]:animate-pulse motion-reduce:transition-none"
        />
      </ProgressPrimitive.Root>
    );
  },
);

Progress.displayName = "Progress";
