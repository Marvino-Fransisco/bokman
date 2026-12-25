import type { Meta } from "@storybook/react-vite";
import { ChartSync } from ".";
import { LineChart } from "../line-chart";

const series = (name: string, values: readonly number[]) => [
  { name, points: values.map((value, month) => ({ date: "2026-0" + (month + 1) + "-01", value })) },
];

export default { component: ChartSync } satisfies Meta<typeof ChartSync>;
export const Default = () => (
  <ChartSync>
    <LineChart
      label="Inflation"
      series={series("Inflation", [3.1, 3.4, 3.2, 3.9, 4.2, 3.8, 3.5, 3.7])}
      formatValue={(value) => value.toFixed(1) + "%"}
    />
    <LineChart
      label="Policy rate"
      stepped
      series={series("Policy rate", [5, 5, 5.25, 5.25, 5.5, 5.5, 5.25, 5])}
      formatValue={(value) => value.toFixed(2) + "%"}
    />
  </ChartSync>
);
