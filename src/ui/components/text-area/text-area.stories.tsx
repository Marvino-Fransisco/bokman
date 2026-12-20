import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextArea } from ".";

const meta = { component: TextArea, args: { "aria-label": "Note", placeholder: "Write a note" } } satisfies Meta<
  typeof TextArea
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { variant: "error", defaultValue: "Too long" } };
export const Disabled: Story = { args: { disabled: true } };
