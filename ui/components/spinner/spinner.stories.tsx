import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { Spinner } from ".";

const meta = { component: Spinner, args: {} } satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Large: Story = { args: { size: "lg" } };
export const InButton: Story = {
  args: { size: "sm" },
  render: (args) => (
    <Button disabled className="gap-2">
      <Spinner {...args} />
      Save
    </Button>
  ),
};
