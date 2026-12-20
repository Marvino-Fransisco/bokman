import type { Meta } from "@storybook/react-vite";
import { StatValue } from ".";

export default { component: StatValue } satisfies Meta<typeof StatValue>;
export const Default = () => <StatValue>1,245.50</StatValue>;
