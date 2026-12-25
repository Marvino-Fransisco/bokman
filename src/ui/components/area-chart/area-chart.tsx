import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { LineChart } from "../line-chart";
import type { AreaChartProps } from "./type";

export const AreaChart = forwardRef<HTMLDivElement, AreaChartProps>(({ loading, className, ...props }, ref) => {
  return (
    <LineChart
      ref={ref}
      className={cn(resolveLoadingClass(loading), className)}
      {...resolveLoading(loading)}
      {...props}
      area
    />
  );
});
AreaChart.displayName = "AreaChart";
