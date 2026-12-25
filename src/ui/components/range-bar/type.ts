import type { LoadingProps } from "../../common/loading/type";

export type RangeBarProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
    label: string;
    min: number;
    max: number;
    value: number;
    references?: readonly { label: string; value: number }[];
    formatValue?: (value: number) => string;
  };
