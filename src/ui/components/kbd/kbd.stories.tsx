import type { Meta } from "@storybook/react-vite";
import { Kbd } from ".";

export default { component: Kbd } satisfies Meta<typeof Kbd>;
export const Default = () => <Kbd>⌘ K</Kbd>;
