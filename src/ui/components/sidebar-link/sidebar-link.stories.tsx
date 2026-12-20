import type { Meta } from "@storybook/react-vite";
import { SidebarLink } from ".";

export default { component: SidebarLink } satisfies Meta<typeof SidebarLink>;
export const Default = () => (
  <SidebarLink href="#reports" active>
    Reports
  </SidebarLink>
);
