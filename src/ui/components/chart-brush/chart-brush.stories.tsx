import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { ChartBrush, type ChartBrushRange } from ".";
import { LineChart } from "../line-chart";

const points = Array.from({ length: 36 }, (_, month) => ({
  date: new Date(Date.UTC(2023, month, 1)).toISOString().slice(0, 10),
  value: month === 20 ? null : 3 + Math.sin(month / 4) * 2,
}));

export default { component: ChartBrush } satisfies Meta<typeof ChartBrush>;
export const Default = () => <ChartBrush label="Visible period" points={points} />;

export const WithChart = () => {
  const [range, setRange] = useState<ChartBrushRange>({ start: "2024-01-01", end: "2025-06-01" });

  return (
    <div className="flex flex-col gap-3">
      <LineChart
        label="Inflation"
        series={[{ name: "Inflation", points }]}
        range={range}
        formatValue={(value) => value.toFixed(1) + "%"}
      />
      <ChartBrush label="Visible period" points={points} range={range} onRangeChange={setRange} />
    </div>
  );
};

export const Empty = () => <ChartBrush label="Visible period" points={[]} />;
