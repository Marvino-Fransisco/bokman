import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from ".";

const meta = { component: Checkbox, args: { "aria-label": "Show bands" } } satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Indeterminate: Story = { args: { defaultChecked: "indeterminate" } };
export const Error: Story = { args: { variant: "error" } };
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };
