import type { Meta } from "@storybook/react-vite";
import { SidebarContent } from ".";
import { SidebarLink } from "../sidebar-link";

export default { component: SidebarContent } satisfies Meta<typeof SidebarContent>;
export const Default = () => (
  <SidebarContent>
    <SidebarLink href="#home">Home</SidebarLink>
  </SidebarContent>
);
