import type { LoadingProps } from "../../common/loading/type";

export type SparklineProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"svg">, "children"> & {
    data: readonly number[];
    label: string;
  };
