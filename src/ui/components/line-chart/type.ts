import type { LoadingProps } from "../../common/loading/type";
import type { HTMLAttributes } from "react";

export type LineChartPoint = { date: string; value: number | null };
export type LineChartSeries = { name: string; points: readonly LineChartPoint[] };
export type LineChartBand = { label: string; from: number | null; to: number | null };
export type LineChartReference = { label: string; value: number };
export type LineChartMarker = { label: string; date: string };
export type LineChartPeriod = { label: string; from: string; to: string };
export type LineChartRange = { start?: string; end?: string };

export interface LineChartProps extends LoadingProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: string;
  series: readonly LineChartSeries[];
  bands?: readonly LineChartBand[];
  references?: readonly LineChartReference[];
  markers?: readonly LineChartMarker[];
  periods?: readonly LineChartPeriod[];
  range?: LineChartRange;
  stepped?: boolean;
  area?: boolean;
  formatValue: (value: number) => string;
}

export type LineChartNotes = Pick<LineChartProps, "references" | "markers" | "periods" | "formatValue">;

export type Scale = {
  readonly x: (date: string) => number;
  readonly y: (value: number) => number;
  readonly clampY: (value: number | null, fallback: number) => number;
  readonly dateAt: (x: number) => number;
  readonly ticks: readonly number[];
  readonly dates: readonly number[];
  readonly start: number;
  readonly end: number;
};
