import type { Meta } from "@storybook/react-vite";
import { DateRangePicker } from ".";

export default { component: DateRangePicker } satisfies Meta<typeof DateRangePicker>;
export const Default = () => (
  <DateRangePicker presets={[{ label: "2025", value: { start: "2025-01-01", end: "2025-12-31" } }]} />
);
export const Invalid = () => <DateRangePicker defaultValue={{ start: "2025-12-01", end: "2025-05-01" }} />;
