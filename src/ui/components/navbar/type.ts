import type { elevationOptions } from "../../common/elevation/variants";

export type NavbarProps = React.ComponentPropsWithoutRef<"nav"> & {
  sticky?: boolean;
  elevation?: keyof typeof elevationOptions;
};
