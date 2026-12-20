import type { Meta } from "@storybook/react-vite";
import { Sparkline } from ".";

export default { component: Sparkline } satisfies Meta<typeof Sparkline>;
export const Default = () => <Sparkline label="Trend" data={[1, 4, 2, 5, 7, 6]} />;
export const Empty = () => <Sparkline data={[]} label="Trend" />;
