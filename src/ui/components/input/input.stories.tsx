import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from ".";

const meta = { component: Input, args: { "aria-label": "Note", placeholder: "Write a note" } } satisfies Meta<
  typeof Input
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { variant: "error", defaultValue: "Too long" } };
export const Disabled: Story = { args: { disabled: true } };
