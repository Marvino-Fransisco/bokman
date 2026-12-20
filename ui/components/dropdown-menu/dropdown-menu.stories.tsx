import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { DropdownMenu } from ".";

const doNothing = () => undefined;

const meta = {
  component: DropdownMenu,
  args: {
    trigger: <Button variant="outline">Actions</Button>,
    items: [
      { id: "edit", label: "Edit", onSelect: doNothing },
      { id: "share", label: "Share", onSelect: doNothing, disabled: true },
      { id: "delete", label: "Delete", onSelect: doNothing, variant: "destructive" },
    ],
  },
} satisfies Meta<typeof DropdownMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
