import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { DialogClose } from "../dialog-close";
import { DialogFooter } from "../dialog-footer";
import { Sheet } from ".";

const meta = {
  component: Sheet,
  args: {
    trigger: <Button variant="outline">Filters</Button>,
    title: "Filters",
    description: "Drag the handle or press Escape to close.",
    children: (
      <DialogFooter>
        <DialogClose>Done</DialogClose>
      </DialogFooter>
    ),
  },
} satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Right: Story = {};
export const Left: Story = { args: { side: "left" } };
export const Top: Story = { args: { side: "top" } };
export const Bottom: Story = { args: { side: "bottom" } };
export const Open: Story = { args: { side: "bottom", defaultOpen: true } };
