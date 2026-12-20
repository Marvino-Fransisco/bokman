import type { Meta } from "@storybook/react-vite";
import { CopyButton } from ".";

export default { component: CopyButton } satisfies Meta<typeof CopyButton>;
export const Default = () => <CopyButton value="42" />;
