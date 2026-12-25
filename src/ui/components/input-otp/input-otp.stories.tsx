import type { Meta } from "@storybook/react-vite";
import { InputOtp } from ".";

export default { component: InputOtp } satisfies Meta<typeof InputOtp>;
export const Default = () => <InputOtp aria-label="Verification code" />;
