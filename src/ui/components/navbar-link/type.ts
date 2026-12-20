import type { ButtonProps } from "../button";

export type NavbarLinkProps = React.ComponentPropsWithoutRef<"a"> & {
  active?: boolean;
  asChild?: boolean;
  variant?: ButtonProps["variant"];
};
