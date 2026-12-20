import type { Meta } from "@storybook/react-vite";
import { NavbarBrand } from ".";

export default { component: NavbarBrand } satisfies Meta<typeof NavbarBrand>;
export const Default = () => (
  <NavbarBrand>
    <a href="#home">Brand</a>
  </NavbarBrand>
);
