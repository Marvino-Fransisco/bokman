import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from ".";

const meta = { component: Switch, args: { "aria-label": "Email alerts" } } satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultChecked: true } };
export const Error: Story = { args: { variant: "error" } };
export const Disabled: Story = { args: { disabled: true } };
