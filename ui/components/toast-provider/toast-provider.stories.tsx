import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { ToastProvider, useToast } from ".";

function ShowToast() {
  const toast = useToast();

  return (
    <Button
      onClick={() =>
        toast.show({
          title: "Thesis saved",
          description: "Swipe right to dismiss.",
          variant: "success",
          action: { label: "Undo", onSelect: () => undefined },
        })
      }
    >
      Save
    </Button>
  );
}

const meta = { component: ToastProvider, args: { children: <ShowToast /> } } satisfies Meta<typeof ToastProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
