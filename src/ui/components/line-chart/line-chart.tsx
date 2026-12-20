"use client";

import { forwardRef } from "react";
import { cn } from "../../util";
import { BAND_LABEL_HEIGHT, DASHES, FILLS, HEIGHT, PADDING, STROKES } from "./constants";
import { useActivePoint, useWidth } from "./hook";
import { createScale, linePath, pointAt } from "./scale";
import type { LineChartProps } from "./type";

const BOTTOM = HEIGHT - PADDING.bottom;

export const LineChart = forwardRef<HTMLDivElement, LineChartProps>(
  ({ className, label, series, bands = [], stepped = false, formatValue, ...props }, ref) => {
    const { ref: plotRef, width } = useWidth();
    const right = width - PADDING.right;
    const scale = createScale(series, bands, width);
    const main = series[0]?.points ?? [];
    const { index, handlers } = useActivePoint(main, scale);

    if (!scale || main.length === 0) {
      return (
        <div ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props}>
          No data yet
        </div>
      );
    }

    const active = main[Math.min(index ?? main.length - 1, main.length - 1)]!;
    const readings = series.map((item) => ({ name: item.name, point: pointAt(item.points, Date.parse(active.date)) }));

    return (
      <div ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-live="polite">
          <span className="text-muted-foreground">{active.date}</span>
          {readings.map(({ name, point }, position) => (
            <span key={name} className="inline-flex items-center gap-1.5">
              <span className={cn("h-0.5 w-4", FILLS[position])} />
              {name}
              <strong className="font-semibold tabular-nums">{point ? formatValue(point.value) : "no data"}</strong>
            </span>
          ))}
        </div>
        <div ref={plotRef} className="w-full">
          <svg
            viewBox={`0 0 ${width} ${HEIGHT}`}
            className="block w-full touch-pan-y outline-none focus-visible:ring-1 focus-visible:ring-ring"
            role="img"
            aria-label={`${label}. Use the arrow keys to read each value.`}
            tabIndex={0}
            {...handlers}
          >
            {bands.map((band, position) => {
              const top = scale.clampY(band.to, PADDING.top);
              const bottom = scale.clampY(band.from, BOTTOM);

              return (
                <g key={band.label}>
                  {position % 2 === 0 && (
                    <rect
                      x={PADDING.left}
                      y={top}
                      width={right - PADDING.left}
                      height={bottom - top}
                      className="fill-muted"
                    />
                  )}
                  {bottom - top >= BAND_LABEL_HEIGHT && (
                    <text x={PADDING.left + 8} y={top + 13} className="fill-muted-foreground text-[11px]">
                      {band.label}
                    </text>
                  )}
                </g>
              );
            })}
            {(stepped ? [] : scale.ticks).map((tick) => (
              <g key={tick}>
                <line
                  x1={PADDING.left}
                  x2={right}
                  y1={scale.y(tick)}
                  y2={scale.y(tick)}
                  className="stroke-border"
                  strokeWidth={0.5}
                />
                <text
                  x={PADDING.left - 8}
                  y={scale.y(tick) + 4}
                  textAnchor="end"
                  className="fill-muted-foreground text-[11px] tabular-nums"
                >
                  {formatValue(tick)}
                </text>
              </g>
            ))}
            {scale.dates.map((x, tick) => (
              <text
                key={x}
                x={x}
                y={HEIGHT - 8}
                textAnchor={tick === 0 ? "start" : tick === scale.dates.length - 1 ? "end" : "middle"}
                className="fill-muted-foreground text-[11px]"
              >
                {new Date(scale.dateAt(x)).toISOString().slice(0, 7)}
              </text>
            ))}
            {series.map((item, position) => (
              <path
                key={item.name}
                d={linePath(item.points, scale, stepped)}
                className={cn("fill-none", STROKES[position])}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeDasharray={DASHES[position]}
              />
            ))}
            <line
              x1={scale.x(active.date)}
              x2={scale.x(active.date)}
              y1={PADDING.top}
              y2={BOTTOM}
              className="stroke-muted-foreground"
              strokeWidth={index === null ? 0 : 1}
            />
            <circle
              cx={scale.x(active.date)}
              cy={scale.y(active.value)}
              r={4.5}
              className="fill-foreground stroke-background"
              strokeWidth={2}
            />
          </svg>
        </div>
      </div>
    );
  },
);

LineChart.displayName = "LineChart";
