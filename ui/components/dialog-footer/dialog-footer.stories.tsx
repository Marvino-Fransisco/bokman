import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { DialogFooter } from ".";

const meta = {
  component: DialogFooter,
  args: {
    children: (
      <>
        <Button variant="outline">Cancel</Button>
        <Button>Save</Button>
      </>
    ),
  },
} satisfies Meta<typeof DialogFooter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
