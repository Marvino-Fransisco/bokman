import type { LoadingProps } from "../../common/loading/type";
import type { elevationOptions } from "../../common/elevation/variants";

export type NavbarProps = LoadingProps &
  React.ComponentPropsWithoutRef<"nav"> & {
    sticky?: boolean;
    elevation?: keyof typeof elevationOptions;
  };
