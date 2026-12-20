import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "../breadcrumb";
import { BreadcrumbItem } from ".";

const meta = {
  component: BreadcrumbItem,
  args: { href: "#macro", children: "Macro" },
  decorators: [
    (Story) => (
      <Breadcrumb>
        <Story />
      </Breadcrumb>
    ),
  ],
} satisfies Meta<typeof BreadcrumbItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Current: Story = { args: { href: undefined, current: true } };
export const AsChild: Story = { args: { href: undefined, asChild: true, children: <a href="#top">A router link</a> } };
