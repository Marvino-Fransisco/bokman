import type { Meta } from "@storybook/react-vite";
import { AreaChart } from ".";

export default { component: AreaChart } satisfies Meta<typeof AreaChart>;
export const Default = () => (
  <AreaChart
    label="Employment"
    formatValue={String}
    series={[
      {
        name: "Jobs",
        points: [
          { date: "2025-01-01", value: 2 },
          { date: "2025-02-01", value: 5 },
          { date: "2025-03-01", value: 3 },
        ],
      },
    ]}
  />
);
export const Empty = () => <AreaChart label="Jobs" series={[]} formatValue={String} />;
