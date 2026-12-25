import type { LoadingProps } from "../../common/loading/type";
import type { LineChartProps } from "../line-chart";

export type AreaChartProps = LoadingProps & Omit<LineChartProps, "area">;
