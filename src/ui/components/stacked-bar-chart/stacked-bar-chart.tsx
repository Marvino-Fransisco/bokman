"use client";
import { forwardRef, useState } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useInspection } from "../../common/chart/hook";
import { axis } from "../../common/chart/scale";
import { EmptyState } from "../empty-state";
import { ChartTooltip } from "../chart-tooltip";
import { ChartLegend } from "../chart-legend";
import { fill } from "../../common/chart/palette";
import { barIndex, reading, stack } from "./scale";
import type { StackedBarChartProps } from "./type";

export const StackedBarChart = forwardRef<HTMLDivElement, StackedBarChartProps>(
  ({ loading, data, label, formatValue = String, className, ...props }, ref) => {
    const names = Array.from(new Set(data.flatMap((item) => Object.keys(item.values))));
    const [hidden, setHidden] = useState<readonly string[]>([]);
    const bars = data.map((item) => stack(item.values, names, hidden));

    const y = axis(
      bars.flatMap((bar) => [bar.low, bar.high]),
      250,
      12,
    );

    const { index, handlers, inspect } = useInspection(data.length);
    const active = data[index];
    const step = 532 / data.length;

    if (!active || !names.length) {
      return (
        <EmptyState
          ref={ref}
          title="No data"
          description={label}
          className={className}
          {...resolveLoading(loading)}
          {...props}
        />
      );
    }

    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "flex flex-col gap-2", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {names.length > 1 && <ChartLegend series={names} hiddenSeries={hidden} onHiddenChange={setHidden} />}
        <ChartTooltip
          label={active.label}
          items={names.map((name) => ({
            name,
            value: reading(active.values[name], hidden.includes(name), formatValue),
          }))}
        />
        <svg
          role="img"
          aria-label={label + ". Arrow keys inspect bars."}
          tabIndex={0}
          viewBox="0 0 600 286"
          className="w-full outline-none focus-visible:ring-1 focus-visible:ring-primary"
          {...handlers}
          onPointerMove={(event) => inspect(barIndex(event, step))}
        >
          {y.ticks.map((tick) => (
            <g key={tick}>
              <line className="stroke-border" x1={56} x2={590} y1={y.at(tick)} y2={y.at(tick)} />
              <text x={52} y={y.at(tick) + 4} textAnchor="end" className="fill-muted text-xs">
                {formatValue(tick)}
              </text>
            </g>
          ))}
          {bars.map((bar, i) => (
            <g key={data[i].label} opacity={i === index ? 1 : 0.75}>
              {bar.parts.map((part) => (
                <rect
                  key={part.name}
                  x={56 + (i + 0.12) * step}
                  width={step * 0.76}
                  y={y.at(part.top)}
                  height={y.at(part.bottom) - y.at(part.top)}
                  className={fill(part.color)}
                >
                  <title>{part.name + ": " + formatValue(part.value)}</title>
                </rect>
              ))}
              {i % Math.ceil(data.length / 7) === 0 && (
                <text x={56 + (i + 0.5) * step} y={272} textAnchor="middle" className="fill-muted text-xs">
                  {data[i].label}
                </text>
              )}
            </g>
          ))}
          <line x1={56} x2={590} y1={y.at(0)} y2={y.at(0)} className="stroke-muted" />
        </svg>
      </div>
    );
  },
);
StackedBarChart.displayName = "StackedBarChart";
