import type { LoadingProps } from "../../common/loading/type";

export type ChartBrushPoint = { date: string; value: number | null };
export type ChartBrushRange = { start?: string; end?: string };
export type ChartBrushProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
    label: string;
    points: readonly ChartBrushPoint[];
    range?: ChartBrushRange;
    defaultRange?: ChartBrushRange;
    onRangeChange?: (range: Required<ChartBrushRange>) => void;
  };
