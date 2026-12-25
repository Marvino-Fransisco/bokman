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
          "w-full justify-start gap-2 overflow-hidden px-3",
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        {Custom ? <Custom size={16} /> : <Icon name={icon as IconName} size={16} />}
        <span className="min-w-0 truncate transition-opacity duration-200 ease-out group-data-[collapsed=true]/sidebar:opacity-0 motion-reduce:transition-none">{children}</span>
      </NavbarLink>
    );
  },
);
SidebarLink.displayName = "SidebarLink";
