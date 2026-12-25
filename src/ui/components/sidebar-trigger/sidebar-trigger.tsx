"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Button } from "../button";
import { Icon } from "../icon";
import { useSidebar } from "../sidebar-provider";
import type { SidebarTriggerProps } from "./type";

export const SidebarTrigger = forwardRef<HTMLButtonElement, SidebarTriggerProps>(
  ({ loading, children, onClick, className, ...props }, ref) => {
    const { id, desktop, trigger, open, setOpen, collapsed, setCollapsed } = useSidebar();

    return (
      <Button
        type="button"
        aria-label="Toggle sidebar"
        aria-controls={desktop || open ? id : undefined}
        aria-expanded={desktop ? !collapsed : open}
        aria-haspopup={desktop ? undefined : "dialog"}
        ref={ref}
        className={cn(resolveLoadingClass(loading), className)}
        size="icon"
        variant="ghost"
        {...resolveLoading(loading)}
        {...props}
        onClick={(event) => {
          onClick?.(event);

          if (!event.defaultPrevented) {
            trigger.current = event.currentTarget;

            if (desktop) {
              setCollapsed(!collapsed);
            } else {
              setOpen(!open);
            }
          }
        }}
      >
        {children ?? <Icon name="panel-left" size={16} />}
      </Button>
    );
  },
);
SidebarTrigger.displayName = "SidebarTrigger";
