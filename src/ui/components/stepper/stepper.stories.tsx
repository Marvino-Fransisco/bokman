import type { Meta } from "@storybook/react-vite";
import { Stepper } from ".";

export default { component: Stepper } satisfies Meta<typeof Stepper>;
export const Default = () => <Stepper steps={["Account", "Details", "Review"]} current={1} />;
