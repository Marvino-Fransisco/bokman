import type { LoadingProps } from "../../common/loading/type";

export type StackedBarChartProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
    label: string;
    formatValue?: (value: number) => string;
    data: readonly { label: string; values: Readonly<Record<string, number>> }[];
  };
