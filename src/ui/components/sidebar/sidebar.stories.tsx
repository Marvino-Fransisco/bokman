import type { Meta } from "@storybook/react-vite";
import { Sidebar } from ".";
import { SidebarProvider } from "../sidebar-provider";
import { SidebarTrigger } from "../sidebar-trigger";
import { SidebarHeader } from "../sidebar-header";
import { SidebarContent } from "../sidebar-content";
import { SidebarGroup } from "../sidebar-group";
import { SidebarLink } from "../sidebar-link";
import { SidebarFooter } from "../sidebar-footer";
import { Home } from "lucide-react";

export default { component: Sidebar } satisfies Meta<typeof Sidebar>;
export const Default = () => (
  <SidebarProvider>
    <SidebarTrigger />
    <Sidebar collapsible>
      <SidebarHeader>Workspace</SidebarHeader>
      <SidebarContent>
        <SidebarGroup label="Markets">
          <SidebarLink href="#home" active icon={Home}>
            Home
          </SidebarLink>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Account</SidebarFooter>
    </Sidebar>
  </SidebarProvider>
);
