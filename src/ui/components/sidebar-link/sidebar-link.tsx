import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Icon, type IconName } from "../icon";
import { NavbarLink } from "../navbar-link";
import type { SidebarLinkProps } from "./type";

export const SidebarLink = forwardRef<HTMLAnchorElement, SidebarLinkProps>(
  ({ loading, active, icon = "circle", children, className, ...props }, ref) => {
    const Custom = typeof icon === "string" ? undefined : icon;

    return (
      <NavbarLink
        ref={ref}
        active={active}
        title={typeof children === "string" ? children : undefined}
        className={cn(
          resolveLoadingClass(loading),
          "w-full justify-start gap-2 px-2 group-data-[collapsed=true]/sidebar:justify-center",
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        {Custom ? <Custom size={16} /> : <Icon name={icon as IconName} size={16} />}
        <span className="group-data-[collapsed=true]/sidebar:sr-only">{children}</span>
      </NavbarLink>
    );
  },
);
SidebarLink.displayName = "SidebarLink";
