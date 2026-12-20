import { forwardRef } from "react";
import { LineChart } from "../line-chart";
import type { AreaChartProps } from "./type";

export const AreaChart = forwardRef<HTMLDivElement, AreaChartProps>(({ className, ...props }, ref) => {
  return <LineChart ref={ref} className={className} {...props} area />;
});
AreaChart.displayName = "AreaChart";
