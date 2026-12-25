import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { linearScale } from "../../common/chart/scale";
import { cn } from "../../util";

import type { SparklineProps } from "./type";

export const Sparkline = forwardRef<SVGSVGElement, SparklineProps>(
  ({ loading, data, label, className, ...props }, ref) => {
    const values = data.filter(Number.isFinite);
    const low = Math.min(...values);
    const high = Math.max(...values);
    const y = linearScale(low, high, 30, 2);
    const points = values.map((v, i) => [2 + (i * 116) / (values.length - 1 || 1), y(v)].join(",")).join(" ");

    const summary = values.length
      ? [label, values[0], "to", values.at(-1), "min", low, "max", high].join(" ")
      : label + ": No data";

    return (
      <svg
        ref={ref}
        role="img"
        aria-label={summary}
        viewBox="0 0 120 32"
        className={cn(resolveLoadingClass(loading), "h-8 w-32 text-primary", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {values.length > 1 ? (
          <polyline fill="none" stroke="currentColor" strokeWidth={2} points={points} />
        ) : values.length ? (
          <circle cx={60} cy={16} r={2} fill="currentColor" />
        ) : (
          <text x={4} y={21} fill="currentColor">
            No data
          </text>
        )}
      </svg>
    );
  },
);
Sparkline.displayName = "Sparkline";
