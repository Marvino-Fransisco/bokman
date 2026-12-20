import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { Tooltip } from ".";

const meta = {
  component: Tooltip,
  args: {
    content: "Compares unemployment with its lowest point of the last year",
    children: <Button variant="outline">Sahm rule</Button>,
  },
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const EdgeAlignment: Story = {
  render: (args) => (
    <div className="fixed inset-4 grid content-between grid-cols-2 justify-items-start [&>:nth-child(even)]:justify-self-end">
      <Tooltip {...args} side="top" />
      <Tooltip {...args} side="top" />
      <Tooltip {...args} />
      <Tooltip {...args} />
    </div>
  ),
};
