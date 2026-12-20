"use client";
import { forwardRef } from "react";
import { cn } from "../../util";
import { Slot } from "radix-ui";
import { buttonVariants } from "../button";
import type { NavbarLinkProps } from "./type";

export const NavbarLink = forwardRef<HTMLAnchorElement, NavbarLinkProps>(
  ({ active, asChild, variant = "ghost", className, ...props }, ref) => {
    const Element = asChild ? Slot.Root : "a";

    return (
      <Element
        ref={ref}
        aria-current={active ? "page" : undefined}
        className={cn(
          buttonVariants({ variant }),
          active && variant === "ghost" && "bg-light font-semibold",
          className,
        )}
        {...props}
      />
    );
  },
);
NavbarLink.displayName = "NavbarLink";
