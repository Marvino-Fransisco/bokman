import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from ".";

const meta = { component: Separator, args: {} } satisfies Meta<typeof Separator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {};
export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <div className="flex h-8 items-center gap-3 text-sm">
      Stocks
      <Separator {...args} />
      Bonds
    </div>
  ),
};
