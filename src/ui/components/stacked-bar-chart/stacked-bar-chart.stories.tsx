import type { Meta } from "@storybook/react-vite";
import { StackedBarChart } from ".";

export default { component: StackedBarChart } satisfies Meta<typeof StackedBarChart>;
export const Default = () => (
  <StackedBarChart
    label="Growth"
    data={[
      { label: "Jan", values: { A: 2, B: 1 } },
      { label: "Feb", values: { A: -3, B: 1 } },
      { label: "Mar", values: { A: 5, B: -4 } },
    ]}
  />
);
export const Empty = () => <StackedBarChart label="Values" data={[]} />;
