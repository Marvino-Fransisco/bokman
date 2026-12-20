import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertDialogAction } from "../alert-dialog-action";
import { AlertDialogCancel } from "../alert-dialog-cancel";
import { Button } from "../button";
import { AlertDialog } from ".";

const meta = {
  component: AlertDialog,
  args: {
    trigger: <Button variant="destructive">Delete</Button>,
    title: "Delete this thesis?",
    description: "You cannot undo this.",
    children: (
      <>
        <AlertDialogCancel>Keep it</AlertDialogCancel>
        <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
      </>
    ),
  },
} satisfies Meta<typeof AlertDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
