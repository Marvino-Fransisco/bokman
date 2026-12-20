import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertTitle } from ".";

const meta = { component: AlertTitle, args: { children: "Markets are closed" } } satisfies Meta<typeof AlertTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
