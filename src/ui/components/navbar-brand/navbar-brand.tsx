import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { NavbarBrandProps } from "./type";

export const NavbarBrand = forwardRef<HTMLDivElement, NavbarBrandProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "min-w-0 font-semibold break-words", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
NavbarBrand.displayName = "NavbarBrand";
