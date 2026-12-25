"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Button } from "../button";
import { useValue } from "../../common/value/hook";
import { swatch } from "../../common/chart/palette";
import type { ChartLegendProps } from "./type";

export const ChartLegend = forwardRef<HTMLDivElement, ChartLegendProps>(
  ({ loading, series, hiddenSeries, onHiddenChange, className, ...props }, ref) => {
    const [hidden, change] = useValue(hiddenSeries, [], onHiddenChange);

    return (
      <div
        ref={ref}
        role="group"
        aria-label="Series"
        className={cn(resolveLoadingClass(loading), "flex flex-wrap gap-1", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {series.map((name, index) => (
          <Button
            key={name}
            type="button"
            variant="ghost"
            aria-pressed={!hidden.includes(name)}
            className="gap-2 aria-[pressed=false]:line-through"
            onClick={() => change(hidden.includes(name) ? hidden.filter((key) => key !== name) : [...hidden, name])}
          >
            <span aria-hidden className={cn("size-2", swatch(index))} />
            {name}
          </Button>
        ))}
      </div>
    );
  },
);
ChartLegend.displayName = "ChartLegend";
