import type { Meta } from "@storybook/react-vite";
import { StatLabel } from ".";

export default { component: StatLabel } satisfies Meta<typeof StatLabel>;
export const Default = () => <StatLabel>Monthly change</StatLabel>;
