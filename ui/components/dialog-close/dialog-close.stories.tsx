import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { DialogFooter } from "../dialog-footer";
import { DialogClose } from ".";

const meta = {
  component: DialogClose,
  args: { children: "Cancel" },
  decorators: [
    (Story) => (
      <Dialog trigger={<Button>Add a thesis</Button>} title="Add a thesis">
        <DialogFooter>
          <Story />
        </DialogFooter>
      </Dialog>
    ),
  ],
} satisfies Meta<typeof DialogClose>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
