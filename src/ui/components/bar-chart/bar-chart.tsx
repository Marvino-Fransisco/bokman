import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { StackedBarChart } from "../stacked-bar-chart";
import type { BarChartProps } from "./type";

export const BarChart = forwardRef<HTMLDivElement, BarChartProps>(
  ({ loading, data, label, className, ...props }, ref) => {
    return (
      <StackedBarChart
        ref={ref}
        className={cn(resolveLoadingClass(loading), className)}
        label={label}
        data={data.map((item) => ({ label: item.label, values: { [label]: item.value } }))}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
BarChart.displayName = "BarChart";
