import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertDialog } from "../alert-dialog";
import { Button } from "../button";
import { AlertDialogCancel } from ".";

const meta = {
  component: AlertDialogCancel,
  args: { children: "Keep it" },
  decorators: [
    (Story) => (
      <AlertDialog
        trigger={<Button variant="outline">Delete</Button>}
        title="Delete this thesis?"
        description="You cannot undo this."
      >
        <Story />
      </AlertDialog>
    ),
  ],
} satisfies Meta<typeof AlertDialogCancel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
