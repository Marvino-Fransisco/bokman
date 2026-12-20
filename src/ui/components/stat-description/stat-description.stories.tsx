import type { Meta } from "@storybook/react-vite";
import { StatDescription } from ".";

export default { component: StatDescription } satisfies Meta<typeof StatDescription>;
export const Default = () => <StatDescription>Previous: 3.10%</StatDescription>;
