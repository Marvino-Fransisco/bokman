import type { Meta } from "@storybook/react-vite";
import { NavbarBrand } from ".";

export default { component: NavbarBrand } satisfies Meta<typeof NavbarBrand>;
export const Default = () => (
  <NavbarBrand>
    <a className="ui-target inline-flex items-center" href="#home">
      Brand
    </a>
  </NavbarBrand>
);
