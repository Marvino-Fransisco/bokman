"use client";
import { forwardRef } from "react";
import { cn } from "../../util";
import { elevationOptions } from "../../common/elevation/variants";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { SIDEBAR_EDGE, SIDEBAR_WIDTH } from "./constants";
import { useSidebarResize } from "./hook";
import { Sheet } from "../sheet";
import { useSidebar } from "../sidebar-provider";
import type { SidebarProps } from "./type";

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  (
    {
      children,
      collapsible = true,
      resizable = true,
      defaultWidth = SIDEBAR_WIDTH,
      onWidthChange,
      loading,
      style,
      label = "Navigation",
      elevation = "base",
      className,
      ...props
    },
    ref,
  ) => {
    const { id, desktop, trigger, open, setOpen, collapsed } = useSidebar();
    const small = collapsible && collapsed;
    const { width, animating, settle, handle } = useSidebarResize(defaultWidth, small, onWidthChange);

    return desktop ? (
      <aside
        id={id}
        ref={ref}
        data-collapsed={small}
        data-animating={animating}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget) {
            settle();
          }
        }}
        style={{ ...style, "--sidebar-width": `${width}px` } as React.CSSProperties}
        aria-label={label}
        className={cn(
          "group/sidebar sticky top-(--sidebar-top,var(--ui-sticky-top,0px)) z-30 hidden h-[calc(100dvh-var(--sidebar-top,var(--ui-sticky-top,0px)))] max-w-full shrink-0 flex-col gap-3 p-2 text-primary lg:flex",
          "data-[animating=true]:transition-[width] data-[animating=true]:duration-200 data-[animating=true]:ease-out motion-reduce:transition-none",
          small ? "w-14" : resizable ? "w-(--sidebar-width)" : "w-64",
          resolveLoadingClass(loading),
          elevationOptions[elevation],
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        {children}
        {resizable && small && <div aria-hidden className={cn(SIDEBAR_EDGE, "pointer-events-none")} />}
        {resizable && !small && (
          <div
            role="separator"
            aria-label={`Resize ${label}`}
            title="Drag to resize, double-click to reset"
            aria-controls={id}
            aria-orientation="vertical"
            tabIndex={0}
            className={cn(
              SIDEBAR_EDGE,
              "cursor-col-resize touch-none outline-none select-none hover:after:bg-primary focus-visible:after:w-1 focus-visible:after:bg-primary",
            )}
            {...handle}
          />
        )}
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
