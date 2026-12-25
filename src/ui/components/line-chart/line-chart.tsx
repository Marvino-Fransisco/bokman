"use client";

import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { fill, stroke } from "../../common/chart/palette";
import { cn } from "../../util";
import { BAND_LABEL_HEIGHT, DASHES, HEIGHT, PADDING } from "./constants";
import { useActivePoint, useWidth } from "./hook";
import { ChartTooltip } from "../chart-tooltip";
import { areaPath, clipSeries, createScale, linePath, pointAt } from "./scale";
import type { LineChartProps, LineChartBand, LineChartNotes, Scale } from "./type";

const BOTTOM = HEIGHT - PADDING.bottom;

function renderBands(bands: readonly LineChartBand[], scale: Scale, right: number) {
  return bands.map((band, position) => {
    const top = scale.clampY(band.to, PADDING.top);
    const bottom = scale.clampY(band.from, BOTTOM);

    return (
      <g key={band.label}>
        {position % 2 === 0 && (
          <rect x={PADDING.left} y={top} width={right - PADDING.left} height={bottom - top} className="fill-light" />
        )}
        {bottom - top >= BAND_LABEL_HEIGHT && (
          <text x={PADDING.left + 8} y={top + 13} className="fill-muted text-[11px]">
            {band.label}
          </text>
        )}
      </g>
    );
  });
}

function renderAxes(scale: Scale, right: number, stepped: boolean, formatValue: (value: number) => string) {
  return (
    <>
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
            className="fill-muted text-[11px] tabular-nums"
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
          className="fill-muted text-[11px]"
        >
          {new Date(scale.dateAt(x)).toISOString().slice(0, 7)}
        </text>
      ))}
    </>
  );
}

function renderNotes(
  { references = [], markers = [], periods = [], formatValue }: LineChartNotes,
  scale: Scale,
  right: number,
) {
  const inside = (date: string) => Date.parse(date) >= scale.start && Date.parse(date) <= scale.end;
  const clamp = (date: string) => Math.min(right, Math.max(PADDING.left, scale.x(date)));

  return (
    <>
      {periods.map((period) => (
        <g key={period.label + period.from}>
          <rect
            x={clamp(period.from)}
            y={PADDING.top}
            width={Math.max(0, clamp(period.to) - clamp(period.from))}
            height={BOTTOM - PADDING.top}
            className="fill-muted"
            fillOpacity={0.15}
          />
          <text x={clamp(period.from) + 4} y={BOTTOM - 6} className="fill-muted text-[11px]">
            {clamp(period.to) - clamp(period.from) > 0 && period.label}
          </text>
        </g>
      ))}
      {references.map((reference) => (
        <g key={reference.label}>
          <line
            x1={PADDING.left}
            x2={right}
            y1={scale.y(reference.value)}
            y2={scale.y(reference.value)}
            className="stroke-muted"
            strokeDasharray="2 4"
          />
          <text x={right - 4} y={scale.y(reference.value) - 4} textAnchor="end" className="fill-muted text-[11px]">
            {reference.label} {formatValue(reference.value)}
          </text>
        </g>
      ))}
      {markers
        .filter((marker) => inside(marker.date))
        .map((marker) => (
          <g key={marker.label + marker.date}>
            <line
              x1={scale.x(marker.date)}
              x2={scale.x(marker.date)}
              y1={PADDING.top}
              y2={BOTTOM}
              className="stroke-muted"
              strokeDasharray="1 3"
            />
            <text
              x={scale.x(marker.date) + (scale.x(marker.date) > right - 96 ? -4 : 4)}
              y={PADDING.top + 10}
              textAnchor={scale.x(marker.date) > right - 96 ? "end" : "start"}
              className="fill-primary text-[11px]"
            >
              {marker.label}
            </text>
          </g>
        ))}
    </>
  );
}

function describeNotes({ references = [], markers = [], periods = [], formatValue }: LineChartNotes) {
  const notes = [
    ...references.map((item) => item.label + ": " + formatValue(item.value)),
    ...markers.map((item) => item.label + ": " + item.date),
    ...periods.map((item) => item.label + ": " + item.from + " to " + item.to),
  ];

  return (
    notes.length > 0 && (
      <ul className="sr-only">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    )
  );
}

export const LineChart = forwardRef<HTMLDivElement, LineChartProps>(
  (
    {
      loading,
      className,
      label,
      series: all,
      bands = [],
      references,
      markers,
      periods,
      range,
      stepped = false,
      area = false,
      formatValue,
      ...props
    },
    ref,
  ) => {
    const { ref: plotRef, width } = useWidth();
    const right = width - PADDING.right;
    const series = clipSeries(all, range);
    const notes = { references, markers, periods, formatValue };

    const scale = createScale(
      series,
      bands,
      width,
      references?.map((item) => item.value),
    );

    const main = series[0]?.points ?? [];
    const { index, handlers } = useActivePoint(main, scale);

    if (!scale || main.length === 0) {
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

    const active = main[Math.min(index ?? main.length - 1, main.length - 1)]!;
    const readings = series.map((item) => ({ name: item.name, point: pointAt(item.points, Date.parse(active.date)) }));

    return (
      <div ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
        <ChartTooltip
          label={active.date}
          items={readings.map(({ name, point }) => ({
            name,
            value: point && point.value !== null ? formatValue(point.value) : null,
          }))}
        />
        <div ref={plotRef} className="w-full">
          <svg
            viewBox={`0 0 ${width} ${HEIGHT}`}
            className="block w-full touch-pan-y outline-none focus-visible:ring-1 focus-visible:ring-primary"
            role="img"
            aria-label={`${label}. Use the arrow keys to read each value.`}
            tabIndex={0}
            {...handlers}
          >
            {renderBands(bands, scale, right)}
            {renderNotes(notes, scale, right)}
            {renderAxes(scale, right, stepped, formatValue)}
            {area &&
              series.map((item, index) => (
                <path
                  key={item.name}
                  d={areaPath(item.points, scale, stepped)}
                  className={fill(index)}
                  fillOpacity={0.15}
                />
              ))}
            {series.map((item, position) => (
              <path
                key={item.name}
                d={linePath(item.points, scale, stepped)}
                className={cn("fill-none", stroke(position))}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={DASHES[position % DASHES.length]}
              />
            ))}
            <line
              x1={scale.x(active.date)}
              x2={scale.x(active.date)}
              y1={PADDING.top}
              y2={BOTTOM}
              className="stroke-muted"
              strokeWidth={index === null ? 0 : 1}
            />
            {active.value !== null && (
              <circle
                cx={scale.x(active.date)}
                cy={scale.y(active.value)}
                r={4.5}
                className="fill-primary stroke-background"
                strokeWidth={2}
              />
            )}
          </svg>
        </div>
        {describeNotes(notes)}
      </div>
    );
  },
);

LineChart.displayName = "LineChart";
