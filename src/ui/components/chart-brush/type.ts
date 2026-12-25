export type ChartBrushPoint = { date: string; value: number | null };
export type ChartBrushRange = { start?: string; end?: string };
export type ChartBrushProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  label: string;
  points: readonly ChartBrushPoint[];
  range?: ChartBrushRange;
  defaultRange?: ChartBrushRange;
  onRangeChange?: (range: Required<ChartBrushRange>) => void;
};
