import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon, ICON_NAMES } from ".";

const meta = {
  component: Icon,
  args: { name: "sparkle", size: 24 },
  argTypes: { name: { control: "select", options: ICON_NAMES } },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Labelled: Story = { args: { name: "alert-triangle", label: "Warning" } };

export const Pack: Story = {
  render: (args) => (
    <ul className="grid grid-cols-3 gap-2 text-xs text-muted sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
      {ICON_NAMES.map((name) => (
        <li key={name} className="flex flex-col items-center gap-2 border border-border bg-base p-3 text-center">
          <Icon {...args} name={name} className="text-primary" />
          <span className="break-all">{name}</span>
        </li>
      ))}
    </ul>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-4 text-primary">
      {[12, 16, 20, 24, 32].map((size) => (
        <Icon key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
