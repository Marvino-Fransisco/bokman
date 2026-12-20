import type { Meta } from "@storybook/react-vite";
import { InputOTP } from ".";

export default { component: InputOTP } satisfies Meta<typeof InputOTP>;
export const Default = () => <InputOTP aria-label="Verification code" />;
