import type { Meta } from "@storybook/react-vite";
import { SidebarLink } from ".";

export default { component: SidebarLink } satisfies Meta<typeof SidebarLink>;
export const Default = () => (
  <SidebarLink href="#reports" active>
    Reports
  </SidebarLink>
);
export const WithIcon = () => (
  <SidebarLink href="#orders" icon="receipt">
    Orders
  </SidebarLink>
);
export const AsChild = () => (
  <SidebarLink asChild icon="box" active>
    <a href="#stock" data-router-link>
      Stock
    </a>
  </SidebarLink>
);
