import type { Meta } from "@storybook/react-vite";
import { PasswordInput } from ".";

export default { component: PasswordInput } satisfies Meta<typeof PasswordInput>;
export const Default = () => <PasswordInput aria-label="Password" />;
export const Invalid = () => <PasswordInput aria-label="Password" error="Too short" />;
