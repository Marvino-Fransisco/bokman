import { forwardRef } from "react";
import { StackedBarChart } from "../stacked-bar-chart";
import type { BarChartProps } from "./type";

export const BarChart = forwardRef<HTMLDivElement, BarChartProps>(({ data, label, className, ...props }, ref) => {
  return (
    <StackedBarChart
      ref={ref}
      className={className}
      label={label}
      data={data.map((item) => ({ label: item.label, values: { [label]: item.value } }))}
      {...props}
    />
  );
});
BarChart.displayName = "BarChart";
