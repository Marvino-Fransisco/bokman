"use client";
import { forwardRef, useState, useRef, useId } from "react";
import { cn } from "../../util";
import { useDesktop } from "./hook";
import { SidebarContext } from "./context";
import type { SidebarProviderProps } from "./type";

export const SidebarProvider = forwardRef<HTMLDivElement, SidebarProviderProps>(
  ({ defaultCollapsed = false, className, ...props }, ref) => {
    const [collapsed, setCollapsed] = useState(defaultCollapsed);
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement | null>(null);
    const id = useId();
    const desktop = useDesktop(setOpen);

    return (
      <SidebarContext.Provider value={{ id, desktop, trigger, open, setOpen, collapsed, setCollapsed }}>
        <div ref={ref} className={cn("flex min-w-0 items-start", className)} {...props} />
      </SidebarContext.Provider>
    );
  },
);
SidebarProvider.displayName = "SidebarProvider";
