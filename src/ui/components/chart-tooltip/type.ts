import type { LoadingProps } from "../../common/loading/type";

export type ChartTooltipProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    label: string;
    items: readonly { name: string; value: React.ReactNode }[];
  };
