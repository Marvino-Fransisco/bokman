import type { Meta } from "@storybook/react-vite";
import { SidebarTrigger } from ".";
import { SidebarProvider } from "../sidebar-provider";
import { Sidebar } from "../sidebar";
import { SidebarLink } from "../sidebar-link";

export default { component: SidebarTrigger } satisfies Meta<typeof SidebarTrigger>;
export const Default = () => (
  <SidebarProvider>
    <SidebarTrigger>☰</SidebarTrigger>
    <Sidebar>
      <SidebarLink href="#overview">Overview</SidebarLink>
    </Sidebar>
  </SidebarProvider>
);
