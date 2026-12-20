import type { Meta } from "@storybook/react-vite";
import { SidebarHeader } from ".";

export default { component: SidebarHeader } satisfies Meta<typeof SidebarHeader>;
export const Default = () => <SidebarHeader>Workspace</SidebarHeader>;
