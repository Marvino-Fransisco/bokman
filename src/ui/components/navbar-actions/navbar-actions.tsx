import { forwardRef } from "react";
import { cn } from "../../util";

import type { NavbarActionsProps } from "./type";

export const NavbarActions = forwardRef<HTMLDivElement, NavbarActionsProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("ms-auto flex flex-wrap items-center gap-1", className)} {...props} />;
});
NavbarActions.displayName = "NavbarActions";
