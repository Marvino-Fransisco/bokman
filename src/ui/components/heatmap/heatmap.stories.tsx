import type { Meta } from "@storybook/react-vite";
import { Heatmap } from ".";

export default { component: Heatmap } satisfies Meta<typeof Heatmap>;
export const Default = () => (
  <Heatmap
    label="Annual change"
    columns={["2024", "2025"]}
    rows={[
      { label: "A", values: [-1, 3] },
      { label: "B", values: [0, null] },
    ]}
  />
);
export const Empty = () => <Heatmap label="Values" rows={[]} columns={[]} />;
