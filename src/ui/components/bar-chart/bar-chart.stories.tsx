import type { Meta } from "@storybook/react-vite";
import { BarChart } from ".";

export default { component: BarChart } satisfies Meta<typeof BarChart>;
export const Default = () => (
  <BarChart
    label="Growth"
    data={[
      { label: "Jan", value: 2 },
      { label: "Feb", value: -3 },
      { label: "Mar", value: 5 },
    ]}
  />
);
export const Empty = () => <BarChart label="Values" data={[]} />;
