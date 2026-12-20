"use client";
import { forwardRef } from "react";
import { cn } from "../../util";
import { elevationOptions } from "../../common/elevation/variants";
import { Sheet } from "../sheet";
import { useSidebar } from "../sidebar-provider";
import type { SidebarProps } from "./type";

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  ({ children, collapsible = true, label = "Navigation", elevation = "base", className, ...props }, ref) => {
    const { id, desktop, trigger, open, setOpen, collapsed } = useSidebar();
    const small = collapsible && collapsed;

    return desktop ? (
      <aside
        id={id}
        ref={ref}
        data-collapsed={small}
        aria-label={label}
        className={cn(
          "group/sidebar hidden shrink-0 flex-col gap-3 p-2 text-primary md:flex",
          small ? "w-14" : "w-64",
          elevationOptions[elevation],
          className,
        )}
        {...props}
      >
        {children}
      </aside>
    ) : (
      <Sheet
        id={id}
        side="left"
        title={label}
        open={open}
        onOpenChange={setOpen}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.current?.focus();
        }}
        className={elevationOptions[elevation]}
      >
        <nav
          aria-label={label}
          onClick={(event) => {
            if ((event.target as Element).closest("a")) {
              setOpen(false);
            }
          }}
        >
          {children}
        </nav>
      </Sheet>
    );
  },
);
Sidebar.displayName = "Sidebar";
