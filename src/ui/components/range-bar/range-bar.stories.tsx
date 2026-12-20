import type { Meta } from "@storybook/react-vite";
import { RangeBar } from ".";

export default { component: RangeBar } satisfies Meta<typeof RangeBar>;
export const Default = () => (
  <RangeBar
    label="Outlook"
    min={1.5}
    max={4}
    value={2.9}
    references={[{ label: "Base", value: 2.5 }]}
    formatValue={(n) => n + "%"}
  />
);
export const Outside = () => <RangeBar label="Outlook" min={1} max={4} value={5} />;
