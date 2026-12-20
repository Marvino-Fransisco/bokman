import type { Meta } from "@storybook/react-vite";
import { NavbarContent } from ".";
import { Navbar } from "../navbar";
import { NavbarLink } from "../navbar-link";

export default { component: NavbarContent } satisfies Meta<typeof NavbarContent>;
export const Default = () => (
  <Navbar>
    <NavbarContent>
      <NavbarLink href="#home">Home</NavbarLink>
      <NavbarLink href="#pricing">Pricing</NavbarLink>
    </NavbarContent>
  </Navbar>
);
