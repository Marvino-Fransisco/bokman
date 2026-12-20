import { forwardRef } from "react";
import { cn } from "../../util";
import { swatch } from "../../common/chart/palette";
import type { ChartTooltipProps } from "./type";

export const ChartTooltip = forwardRef<HTMLDivElement, ChartTooltipProps>(
  ({ label, items, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        aria-live="polite"
        aria-atomic="true"
        className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm", className)}
        {...props}
      >
        <span className="text-muted">{label}</span>
        {items.map((item, index) => (
          <span key={item.name} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("h-0.5 w-4", swatch(index))} />
            {item.name}
            <strong className="font-semibold tabular-nums">{item.value ?? "No data"}</strong>
          </span>
        ))}
      </div>
    );
  },
);
ChartTooltip.displayName = "ChartTooltip";
