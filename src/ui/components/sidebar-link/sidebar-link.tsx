import { Circle } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "../../util";
import { NavbarLink } from "../navbar-link";
import type { SidebarLinkProps } from "./type";

export const SidebarLink = forwardRef<HTMLAnchorElement, SidebarLinkProps>(
  ({ active, icon: Icon = Circle, children, className, ...props }, ref) => {
    return (
      <NavbarLink
        ref={ref}
        active={active}
        title={typeof children === "string" ? children : undefined}
        className={cn("w-full justify-start gap-2 px-2 group-data-[collapsed=true]/sidebar:justify-center", className)}
        {...props}
      >
        <Icon size={16} />
        <span className="group-data-[collapsed=true]/sidebar:sr-only">{children}</span>
      </NavbarLink>
    );
  },
);
SidebarLink.displayName = "SidebarLink";
