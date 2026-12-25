import type { Meta, StoryObj } from "@storybook/react-vite";
import { BreadcrumbItem } from "../breadcrumb-item";
import { Breadcrumb } from ".";

const meta = {
  component: Breadcrumb,
  args: {
    children: (
      <>
        <BreadcrumbItem href="#home" icon="home">
          Home
        </BreadcrumbItem>
        <BreadcrumbItem href="#macro">Macro</BreadcrumbItem>
        <BreadcrumbItem current>Rates</BreadcrumbItem>
      </>
    ),
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };

export const Interactive: Story = {
  args: {
    children: (
      <>
        <BreadcrumbItem href="#home" icon="home">
          Home
        </BreadcrumbItem>
        <BreadcrumbItem
          href="#projects"
          menuLabel="Other workspaces"
          menu={[
            { id: "projects", label: "Projects", href: "#projects", current: true, icon: "folder" },
            { id: "reports", label: "Reports", href: "#reports", icon: "chart-bar" },
            { id: "docs", label: "Documentation", href: "https://example.com", open: "new-tab", icon: "file" },
            { id: "archive", label: "Archive", disabled: true, icon: "box" },
          ]}
        >
          Projects
        </BreadcrumbItem>
        <BreadcrumbItem href="https://example.com" open="new-tab">
          Opens a new tab
        </BreadcrumbItem>
        <BreadcrumbItem href="#both" open="both">
          New tab and here
        </BreadcrumbItem>
        <BreadcrumbItem current>Invoice 1042</BreadcrumbItem>
      </>
    ),
  },
};
