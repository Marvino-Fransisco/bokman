import { forwardRef } from "react";
import { cn } from "../../util";

import type { NavbarBrandProps } from "./type";

export const NavbarBrand = forwardRef<HTMLDivElement, NavbarBrandProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("min-w-0 font-semibold break-words", className)} {...props} />;
});
NavbarBrand.displayName = "NavbarBrand";
