import type { Meta } from "@storybook/react-vite";
import { SidebarGroup } from ".";
import { SidebarLink } from "../sidebar-link";

export default { component: SidebarGroup } satisfies Meta<typeof SidebarGroup>;
export const Default = () => (
  <SidebarGroup label="Workspace">
    <SidebarLink href="#reports">Reports</SidebarLink>
  </SidebarGroup>
);
