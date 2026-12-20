import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { Button } from ".";

const meta = { component: Button, args: { children: "Fetch data" } } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Solid: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Destructive: Story = { args: { variant: "destructive" } };
export const Large: Story = { args: { size: "xl" } };
export const Icon: Story = { args: { size: "icon", "aria-label": "Add", children: <Plus size={16} /> } };
export const Disabled: Story = { args: { disabled: true } };
export const AsLink: Story = { args: { asChild: true, children: <a href="#top">A link that looks like a button</a> } };
