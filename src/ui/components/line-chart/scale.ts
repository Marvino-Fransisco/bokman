import { linearScale } from "../../common/chart/scale";
import { DATE_TICKS, HEIGHT, MARGIN_SHARE, NARROW_DATE_TICKS, NARROW_WIDTH, PADDING, TICKS } from "./constants";
import type { LineChartBand, LineChartPoint, LineChartRange, LineChartSeries, Scale } from "./type";

const STEPS = [1, 2, 2.5, 5, 10];

function tickStep(span: number): number {
  const rough = span / TICKS;
  const power = 10 ** Math.floor(Math.log10(rough));

  return (STEPS.find((step) => step * power >= rough) ?? 1) * power;
}

export function clipSeries(series: readonly LineChartSeries[], range: LineChartRange = {}): LineChartSeries[] {
  const start = range.start ? Date.parse(range.start) : -Infinity;
  const end = range.end ? Date.parse(range.end) : Infinity;

  return series.map((item) => ({
    name: item.name,
    points: item.points.filter((point) => Date.parse(point.date) >= start && Date.parse(point.date) <= end),
  }));
}

export function createScale(
  series: readonly LineChartSeries[],
  bands: readonly LineChartBand[],
  width: number,
  references: readonly number[] = [],
): Scale | undefined {
  const points = series.flatMap((item) => item.points);
  const readings = points.flatMap((point) => (point.value === null ? [] : [point.value]));

  if (readings.length === 0) {
    return undefined;
  }

  const edges = bands.flatMap((band) => [band.from, band.to]).filter((edge) => edge !== null);
  const values = [...readings, ...edges, ...references];
  const times = points.map((point) => Date.parse(point.date));
  const [low, high] = [values.reduce((a, b) => Math.min(a, b)), values.reduce((a, b) => Math.max(a, b))];
  const [start, end] = [times.reduce((a, b) => Math.min(a, b)), times.reduce((a, b) => Math.max(a, b))];
  const margin = (high - low || Math.abs(high) || 1) * MARGIN_SHARE;
  const [bottom, top] = [low - margin, high + margin];
  const plotWidth = width - PADDING.left - PADDING.right;
  const y = linearScale(bottom, top, HEIGHT - PADDING.bottom, PADDING.top);
  const dateTicks = width < NARROW_WIDTH ? NARROW_DATE_TICKS : DATE_TICKS;
  const step = tickStep(top - bottom);
  const first = Math.ceil(bottom / step);

  return {
    x: (date) => PADDING.left + ((Date.parse(date) - start) / (end - start || 1)) * plotWidth,
    y,
    clampY: (value, fallback) => (value === null ? fallback : y(Math.min(top, Math.max(bottom, value)))),
    dateAt: (x) => start + ((x - PADDING.left) / plotWidth) * (end - start),
    ticks: Array.from({ length: Math.floor(top / step) - first + 1 }, (_, index) => (first + index) * step),
    dates: Array.from({ length: dateTicks }, (_, index) => PADDING.left + (index * plotWidth) / (dateTicks - 1)),
    start,
    end,
  };
}

export function linePath(points: readonly LineChartPoint[], scale: Scale, stepped: boolean): string {
  let drawing = false;

  return points
    .map((point) => {
      if (point.value === null) {
        drawing = false;

        return "";
      }

      const [x, y] = [scale.x(point.date).toFixed(1), scale.y(point.value).toFixed(1)];
      const next = stepped ? `H${x}V${y}` : `L${x} ${y}`;
      const command = drawing ? next : `M${x} ${y}h0`;

      drawing = true;

      return command;
    })
    .join("");
}

function runs(points: readonly LineChartPoint[]) {
  const groups: LineChartPoint[][] = [[]];

  for (const point of points) {
    if (point.value === null) {
      groups.push([]);
    } else {
      groups.at(-1)!.push(point);
    }
  }

  return groups.filter((group) => group.length > 0);
}

export function areaPath(points: readonly LineChartPoint[], scale: Scale, stepped: boolean) {
  const bottom = HEIGHT - PADDING.bottom;

  return runs(points)
    .map((run) => linePath(run, scale, stepped) + "V" + bottom + "H" + scale.x(run[0]!.date) + "Z")
    .join("");
}

export function pointAt(points: readonly LineChartPoint[], time: number): LineChartPoint | undefined {
  return points.findLast((point) => Date.parse(point.date) <= time) ?? points[0];
}

export function indexAt(points: readonly LineChartPoint[], time: number) {
  return Math.max(
    0,
    points.findLastIndex((point) => Date.parse(point.date) <= time),
  );
}
