import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertDescription } from ".";

const meta = { component: AlertDescription, args: { children: "Prices update again on Monday." } } satisfies Meta<
  typeof AlertDescription
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
