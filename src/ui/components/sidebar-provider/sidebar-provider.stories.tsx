import type { Meta } from "@storybook/react-vite";
import { SidebarProvider } from ".";
import { SidebarTrigger } from "../sidebar-trigger";
import { Sidebar } from "../sidebar";
import { SidebarLink } from "../sidebar-link";

export default { component: SidebarProvider } satisfies Meta<typeof SidebarProvider>;
export const Default = () => (
  <SidebarProvider defaultCollapsed>
    <SidebarTrigger />
    <Sidebar>
      <SidebarLink href="#home">Home</SidebarLink>
    </Sidebar>
  </SidebarProvider>
);
