import type { Meta } from "@storybook/react-vite";
import { SidebarFooter } from ".";

export default { component: SidebarFooter } satisfies Meta<typeof SidebarFooter>;
export const Default = () => <SidebarFooter>Account</SidebarFooter>;
