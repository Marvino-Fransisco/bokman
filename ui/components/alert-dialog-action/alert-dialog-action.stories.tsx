import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertDialog } from "../alert-dialog";
import { Button } from "../button";
import { AlertDialogAction } from ".";

const meta = {
  component: AlertDialogAction,
  args: { children: "Delete" },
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
} satisfies Meta<typeof AlertDialogAction>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Destructive: Story = { args: { variant: "destructive" } };
