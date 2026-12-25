import type { LoadingProps } from "../../common/loading/type";

export type HeatmapProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    label: string;
    columns: readonly string[];
    rows: readonly { label: string; values: readonly (number | null)[] }[];
    formatValue?: (value: number) => string;
  };
