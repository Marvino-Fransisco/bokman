import { forwardRef } from "react";
import { cn } from "../../util";
import { elevationOptions } from "../../common/elevation/variants";
import type { NavbarProps } from "./type";

export const Navbar = forwardRef<HTMLElement, NavbarProps>(
  ({ sticky = false, elevation = "base", className, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        aria-label="Main"
        className={cn(
          "flex flex-wrap items-center gap-2 py-2 text-primary [&>[data-container]]:flex [&>[data-container]]:flex-wrap [&>[data-container]]:items-center [&>[data-container]]:gap-2",
          sticky && "sticky top-0 z-40",
          elevationOptions[elevation],
          className,
        )}
        {...props}
      />
    );
  },
);
Navbar.displayName = "Navbar";
