import type { Meta } from "@storybook/react-vite";
import { DatePicker } from ".";

export default { component: DatePicker } satisfies Meta<typeof DatePicker>;
export const Default = () => <DatePicker aria-label="Observation date" />;
