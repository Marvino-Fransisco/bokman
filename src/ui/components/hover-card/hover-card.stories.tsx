import type { Meta } from "@storybook/react-vite";
import { HoverCard } from ".";
import { Button } from "../button";

export default { component: HoverCard } satisfies Meta<typeof HoverCard>;
export const Default = () => <HoverCard trigger={<Button>GDP</Button>}>Gross domestic product</HoverCard>;
