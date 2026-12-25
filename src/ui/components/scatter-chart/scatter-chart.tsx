"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useInspection } from "../../common/chart/hook";
import { axis } from "../../common/chart/scale";
import { EmptyState } from "../empty-state";
import { ChartTooltip } from "../chart-tooltip";
import type { ScatterChartProps } from "./type";

export const ScatterChart = forwardRef<HTMLDivElement, ScatterChartProps>(
  ({ loading, label, data, formatValue = String, xLabel = "X", yLabel = "Y", className, ...props }, ref) => {
    const points = data.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    const { index, handlers, inspect } = useInspection(points.length);
    const active = points[index];

    if (!active) {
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

    const x = axis(
      points.map((p) => p.x),
      64,
      568,
    );

    const y = axis(
      points.map((p) => p.y),
      250,
      16,
    );

    return (
      <div ref={ref} className={cn(resolveLoadingClass(loading), "flex flex-col gap-2", className)} {...props}>
        <ChartTooltip
          label={active.label ?? label}
          items={[
            { name: xLabel, value: formatValue(active.x) },
            { name: yLabel, value: formatValue(active.y) },
          ]}
        />
        <svg
          role="img"
          aria-label={label + ". Arrow keys inspect points."}
          tabIndex={0}
          viewBox="0 0 600 286"
          className="w-full outline-none focus-visible:ring-1 focus-visible:ring-primary"
          {...handlers}
        >
          {x.ticks.map((tick) => (
            <g key={tick}>
              <line x1={x.at(tick)} x2={x.at(tick)} y1={16} y2={250} className="stroke-border" />
              <text textAnchor="middle" x={x.at(tick)} y={272} className="fill-muted text-xs">
                {formatValue(tick)}
              </text>
            </g>
          ))}
          {y.ticks.map((tick) => (
            <g key={tick}>
              <line y1={y.at(tick)} y2={y.at(tick)} x1={64} x2={568} className="stroke-border" />
              <text textAnchor="end" x={56} y={y.at(tick) + 4} className="fill-muted text-xs">
                {formatValue(tick)}
              </text>
            </g>
          ))}
          {points.map((point, i) => (
            <circle
              key={i}
              cx={x.at(point.x)}
              cy={y.at(point.y)}
              r={index === i ? 7 : 4}
              className="fill-primary stroke-background"
              onPointerEnter={() => inspect(i)}
            >
              <title>{[point.label, formatValue(point.x), formatValue(point.y)].join(" ")}</title>
            </circle>
          ))}
        </svg>
      </div>
    );
  },
);
ScatterChart.displayName = "ScatterChart";
