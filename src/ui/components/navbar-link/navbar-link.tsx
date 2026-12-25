"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Slot } from "radix-ui";
import { buttonVariants } from "../button";
import type { NavbarLinkProps } from "./type";

export const NavbarLink = forwardRef<HTMLAnchorElement, NavbarLinkProps>(
  ({ loading, active, asChild, variant = "ghost", className, ...props }, ref) => {
    const Element = asChild ? Slot.Root : "a";

    return (
      <Element
        ref={ref}
        aria-current={active ? "page" : undefined}
        className={cn(
          resolveLoadingClass(loading),
          buttonVariants({ variant }),
          active && variant === "ghost" && "bg-light font-semibold in-data-indicator:bg-transparent",
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
NavbarLink.displayName = "NavbarLink";
