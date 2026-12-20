"use client";

import { Progress as ProgressPrimitive } from "radix-ui";
import { forwardRef, type CSSProperties } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { MAX } from "./constants";
import type { ProgressProps } from "./type";

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, radius, label, value = null, max = MAX, ...props }, ref) => {
    const share = value === null ? MAX : (value / max) * MAX;

    return (
      <ProgressPrimitive.Root
        ref={ref}
        aria-label={label}
        value={value}
        max={max}
        className={cn("h-1.5 w-full overflow-hidden bg-muted-foreground/30", radiusVariants({ radius }), className)}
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
