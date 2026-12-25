import type { LoadingProps } from "../../common/loading/type";

export type BarChartProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
    label: string;
    formatValue?: (value: number) => string;
    data: readonly { label: string; value: number }[];
  };
