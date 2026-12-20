import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label } from ".";

const meta = { component: Label, args: { children: "Email address" } } satisfies Meta<typeof Label>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { variant: "error" } };
export const Muted: Story = { args: { variant: "muted" } };
