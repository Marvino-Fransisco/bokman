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
export const WithIcon: Story = { args: { icon: "home", children: "Home" } };
export const NewTab: Story = { args: { href: "https://example.com", open: "new-tab", children: "Documentation" } };
export const NewTabAndRedirect: Story = { args: { href: "#macro", open: "both" } };
export const ClickOnly: Story = { args: { href: undefined, onClick: () => undefined, children: "Runs a function" } };
export const Loading: Story = { args: { loading: true } };

export const WithMenu: Story = {
  args: {
    menu: [
      { id: "macro", label: "Macro", href: "#macro", current: true },
      { id: "markets", label: "Markets", href: "#markets" },
      { id: "news", label: "News", href: "https://example.com", open: "new-tab" },
    ],
  },
};
