"use client";
import { forwardRef, useState } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Slider } from "../slider";
import { HEIGHT, WIDTH } from "./constants";
import { overview, rangeIndexes } from "./resolver";
import type { ChartBrushProps, ChartBrushRange } from "./type";

export const ChartBrush = forwardRef<HTMLDivElement, ChartBrushProps>(
  ({ loading, label, points, range, defaultRange, onRangeChange, className, ...props }, ref) => {
    const [inner, setInner] = useState<ChartBrushRange | undefined>(defaultRange);
    const [low, high] = rangeIndexes(points, range ?? inner);
    const last = Math.max(1, points.length - 1);

    if (points.length < 2) {
      return (
        <div
          ref={ref}
          className={cn(resolveLoadingClass(loading), "text-sm text-muted", className)}
          {...resolveLoading(loading)}
          {...props}
        >
          No data yet
        </div>
      );
    }

    return (
      <div ref={ref} className={cn("flex min-w-0 flex-col gap-1", className)} {...props}>
        <div className="relative">
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden className="block h-10 w-full">
            <rect
              x={(low / last) * WIDTH}
              width={((high - low) / last) * WIDTH}
              height={HEIGHT}
              className="fill-muted"
              fillOpacity={0.15}
            />
            <path
              d={overview(points)}
              className="fill-none stroke-muted"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <Slider
            label={label}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2"
            min={0}
            max={points.length - 1}
            step={1}
            minStepsBetweenThumbs={1}
            value={[low, high]}
            onValueChange={([from = low, to = high]) => {
              const next = { start: points[from]!.date, end: points[to]!.date };

              setInner(next);
              onRangeChange?.(next);
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted tabular-nums">
          <span>{points[low]!.date}</span>
          <span>{points[high]!.date}</span>
        </div>
      </div>
    );
  },
);
ChartBrush.displayName = "ChartBrush";
