import type { LoadingProps } from "../../common/loading/type";

export type ChartLegendProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    series: readonly string[];
    hiddenSeries?: readonly string[];
    onHiddenChange?: (names: readonly string[]) => void;
  };
