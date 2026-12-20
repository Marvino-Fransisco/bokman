import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from ".";

const meta = { component: Badge, args: { children: "Calm" } } satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Success: Story = { args: { variant: "success" } };
export const Warning: Story = { args: { variant: "warning" } };
export const Destructive: Story = { args: { variant: "destructive" } };
