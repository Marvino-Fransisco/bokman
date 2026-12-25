import { linearScale } from "../../common/chart/scale";
import { HEIGHT, INSET, WIDTH } from "./constants";
import type { ChartBrushPoint, ChartBrushRange } from "./type";

export function rangeIndexes(points: readonly ChartBrushPoint[], range: ChartBrushRange = {}): [number, number] {
  const last = Math.max(0, points.length - 1);
  const from = range.start ? Date.parse(range.start) : -Infinity;
  const to = range.end ? Date.parse(range.end) : Infinity;
  const start = points.findIndex((point) => Date.parse(point.date) >= from);
  const end = points.findLastIndex((point) => Date.parse(point.date) <= to);
  const low = start < 0 ? last : start;

  return [low, Math.max(low, end)];
}

export function overview(points: readonly ChartBrushPoint[]) {
  const values = points.flatMap((point) => (point.value === null ? [] : [point.value]));
  const y = linearScale(Math.min(...values), Math.max(...values), HEIGHT - INSET, INSET);
  const x = linearScale(0, Math.max(1, points.length - 1), 0, WIDTH);
  let drawing = false;

  return points
    .map((point, index) => {
      if (point.value === null) {
        drawing = false;

        return "";
      }

      const command = (drawing ? "L" : "M") + x(index).toFixed(1) + " " + y(point.value).toFixed(1);

      drawing = true;

      return command;
    })
    .join("");
}
