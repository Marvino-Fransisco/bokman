import type { Meta } from "@storybook/react-vite";
import { NavbarLink } from ".";

export default { component: NavbarLink } satisfies Meta<typeof NavbarLink>;
export const Default = () => (
  <NavbarLink href="#pricing" active>
    Pricing
  </NavbarLink>
);
