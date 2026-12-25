import type { LoadingProps } from "../../common/loading/type";
import type { ButtonProps } from "../button";

export type NavbarLinkProps = LoadingProps &
  React.ComponentPropsWithoutRef<"a"> & {
    active?: boolean;
    asChild?: boolean;
    variant?: ButtonProps["variant"];
  };
