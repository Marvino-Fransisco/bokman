import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "../icon";
import { Button } from ".";

const meta = { component: Button, args: { children: "Fetch data" } } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Solid: Story = {};
export const HeaderActions: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button {...args} variant="ghost">
        Log in
      </Button>
      <Button {...args} variant="solid">
        Join for free
      </Button>
    </div>
  ),
};
export const Outline: Story = { args: { variant: "outline" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Link: Story = { args: { variant: "link", children: "Forgot password?" } };
export const Destructive: Story = { args: { variant: "destructive" } };
export const Large: Story = { args: { size: "xl" } };
export const IconOnly: Story = {
  args: { size: "icon", "aria-label": "Add", children: <Icon name="plus" size={16} /> },
};
export const Disabled: Story = { args: { disabled: true } };
export const AsLink: Story = { args: { asChild: true, children: <a href="#top">A link that looks like a button</a> } };
