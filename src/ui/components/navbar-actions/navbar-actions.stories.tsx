import type { Meta } from "@storybook/react-vite";
import { NavbarActions } from ".";
import { NavbarLink } from "../navbar-link";

export default { component: NavbarActions } satisfies Meta<typeof NavbarActions>;
export const Default = () => (
  <NavbarActions>
    <NavbarLink href="#login">Log in</NavbarLink>
    <NavbarLink href="#join" variant="solid">
      Join
    </NavbarLink>
  </NavbarActions>
);
