"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { elevationOptions } from "../../common/elevation/variants";
import { useStickyTop } from "./hook";
import type { NavbarProps } from "./type";

export const Navbar = forwardRef<HTMLElement, NavbarProps>(
  ({ loading, sticky = false, elevation = "base", className, ...props }, ref) => {
    const bar = useStickyTop(sticky, ref);

    return (
      <nav
        ref={bar}
        aria-label="Main"
        className={cn(
          resolveLoadingClass(loading),
          "flex flex-wrap items-center gap-2 py-2 text-primary [&>[data-container]]:flex [&>[data-container]]:flex-wrap [&>[data-container]]:items-center [&>[data-container]]:gap-2",
          sticky && "sticky top-0 z-40",
          elevationOptions[elevation],
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
Navbar.displayName = "Navbar";
