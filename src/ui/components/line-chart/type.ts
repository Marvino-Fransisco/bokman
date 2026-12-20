import type { HTMLAttributes } from "react";

export type LineChartPoint = { date: string; value: number };
export type LineChartSeries = { name: string; points: readonly LineChartPoint[] };
export type LineChartBand = { label: string; from: number | null; to: number | null };

export interface LineChartProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: string;
  series: readonly LineChartSeries[];
  bands?: readonly LineChartBand[];
  stepped?: boolean;
  area?: boolean;
  formatValue: (value: number) => string;
}

export type Scale = {
  readonly x: (date: string) => number;
  readonly y: (value: number) => number;
  readonly clampY: (value: number | null, fallback: number) => number;
  readonly dateAt: (x: number) => number;
  readonly ticks: readonly number[];
  readonly dates: readonly number[];
};
