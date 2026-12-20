import type { Meta } from "@storybook/react-vite";
import { ChartTooltip } from ".";

export default { component: ChartTooltip } satisfies Meta<typeof ChartTooltip>;
export const Default = () => (
  <ChartTooltip
    label="2025-01"
    items={[
      { name: "Change", value: "4.1%" },
      { name: "Forecast", value: null },
    ]}
  />
);
