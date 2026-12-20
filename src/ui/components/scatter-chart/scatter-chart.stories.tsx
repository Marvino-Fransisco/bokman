import type { Meta } from "@storybook/react-vite";
import { ScatterChart } from ".";

export default { component: ScatterChart } satisfies Meta<typeof ScatterChart>;
export const Default = () => (
  <ScatterChart
    label="Comparison"
    data={[
      { x: 1, y: 4 },
      { x: 4, y: 6 },
      { x: 5, y: 3 },
      { x: 7, y: 9 },
    ]}
  />
);
export const Empty = () => <ScatterChart label="Values" data={[]} />;
