import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { NavbarActionsProps } from "./type";

export const NavbarActions = forwardRef<HTMLDivElement, NavbarActionsProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "ms-auto flex flex-wrap items-center gap-1", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
NavbarActions.displayName = "NavbarActions";
