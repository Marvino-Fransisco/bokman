import { linearScale } from "../../common/chart/scale";
import { DATE_TICKS, HEIGHT, MARGIN_SHARE, NARROW_DATE_TICKS, NARROW_WIDTH, PADDING, TICKS } from "./constants";
import type { LineChartBand, LineChartPoint, LineChartSeries, Scale } from "./type";

const STEPS = [1, 2, 2.5, 5, 10];

function tickStep(span: number): number {
  const rough = span / TICKS;
  const power = 10 ** Math.floor(Math.log10(rough));

  return (STEPS.find((step) => step * power >= rough) ?? 1) * power;
}

export function createScale(
  series: readonly LineChartSeries[],
  bands: readonly LineChartBand[],
  width: number,
): Scale | undefined {
  const points = series.flatMap((item) => item.points);

  if (points.length === 0) {
    return undefined;
  }

  const edges = bands.flatMap((band) => [band.from, band.to]).filter((edge) => edge !== null);
  const values = [...points.map((point) => point.value), ...edges];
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
  };
}

export function linePath(points: readonly LineChartPoint[], scale: Scale, stepped: boolean): string {
  return points
    .map((point, index) => {
      const [x, y] = [scale.x(point.date).toFixed(1), scale.y(point.value).toFixed(1)];

      if (index === 0) {
        return `M${x} ${y}`;
      }

      return stepped ? `H${x}V${y}` : `L${x} ${y}`;
    })
    .join("");
}

export function areaPath(points: readonly LineChartPoint[], scale: Scale, stepped: boolean) {
  const first = points[0];

  if (!first) {
    return "";
  }

  const bottom = HEIGHT - PADDING.bottom;

  return linePath(points, scale, stepped) + "V" + bottom + "H" + scale.x(first.date) + "Z";
}

export function pointAt(points: readonly LineChartPoint[], time: number): LineChartPoint | undefined {
  return points.findLast((point) => Date.parse(point.date) <= time) ?? points[0];
}
