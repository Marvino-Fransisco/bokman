import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { RangeBarProps } from "./type";

export const RangeBar = forwardRef<HTMLDivElement, RangeBarProps>(
  ({ loading, label, min, max, value, references = [], formatValue = String, className, ...props }, ref) => {
    const percent = (n: number) => Math.min(100, Math.max(0, (100 * (n - min)) / (max - min))) + "%";

    if (![min, max, value].every(Number.isFinite) || max <= min) {
      return (
        <div ref={ref} className={className} {...resolveLoading(loading)} {...props}>
          {label}: Invalid range
        </div>
      );
    }

    const position = value < min ? "below range" : value > max ? "above range" : "";

    return (
      <div ref={ref} className={cn(resolveLoadingClass(loading), "flex flex-col gap-2 text-sm", className)} {...props}>
        <strong>{label}</strong>
        <div className="flex flex-wrap justify-between gap-2 text-muted">
          <span>{formatValue(min)}</span>
          {references.map((point) => (
            <span key={point.label}>
              {point.label}: {formatValue(point.value)}
            </span>
          ))}
          <span>{formatValue(max)}</span>
        </div>
        <div className="relative mx-1 my-2 h-0.5 bg-border" aria-hidden>
          {references
            .filter((point) => point.value >= min && point.value <= max)
            .map((point) => (
              <span
                key={point.label}
                className="absolute top-1/2 left-(--point) h-3 w-px -translate-y-1/2 bg-muted"
                style={{ "--point": percent(point.value) } as React.CSSProperties}
              />
            ))}
          <span
            className="absolute top-1/2 left-(--point) size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
            style={{ "--point": percent(value) } as React.CSSProperties}
          />
        </div>
        <span>
          Current: {formatValue(value)} {position}
        </span>
      </div>
    );
  },
);
RangeBar.displayName = "RangeBar";
