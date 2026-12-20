import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { Dialog } from ".";

const meta = {
  component: Dialog,
  args: {
    trigger: <Button>Add a thesis</Button>,
    title: "Add a thesis",
    description: "Write what you expect and what would prove you wrong.",
    children: <Button>Save</Button>,
  },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
export const Small: Story = { args: { size: "sm", defaultOpen: true } };
