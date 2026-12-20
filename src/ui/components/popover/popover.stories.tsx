import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { Popover } from ".";

const meta = {
  component: Popover,
  args: {
    label: "Sources",
    trigger: <Button variant="outline">Sources</Button>,
    children: "FRED and the Bureau of Labor Statistics",
  },
} satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
