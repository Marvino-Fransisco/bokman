import type { Meta } from "@storybook/react-vite";
import { Navbar } from ".";
import { Container } from "../container";
import { NavbarBrand } from "../navbar-brand";
import { NavbarContent } from "../navbar-content";
import { NavbarLink } from "../navbar-link";
import { NavbarActions } from "../navbar-actions";

export default { component: Navbar } satisfies Meta<typeof Navbar>;
export const Default = () => (
  <Navbar sticky>
    <Container>
      <NavbarBrand>Brand</NavbarBrand>
      <NavbarContent>
        <NavbarLink href="#news" active>
          News
        </NavbarLink>
        <NavbarLink href="#about">About</NavbarLink>
      </NavbarContent>
      <NavbarActions>
        <NavbarLink href="#login" variant="ghost">
          Log in
        </NavbarLink>
        <NavbarLink href="#join" variant="solid">
          Join for free
        </NavbarLink>
      </NavbarActions>
    </Container>
  </Navbar>
);
