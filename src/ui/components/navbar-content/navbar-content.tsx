"use client";
import { forwardRef, useState, useId, useRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Button } from "../button";
import { Icon } from "../icon";
import type { NavbarContentProps } from "./type";

export const NavbarContent = forwardRef<HTMLDivElement, NavbarContentProps>(
  ({ loading, children, onKeyDown, menuLabel = "Toggle navigation", className, ...props }, ref) => {
    const [open, setOpen] = useState(false);
    const id = useId();
    const trigger = useRef<HTMLButtonElement>(null);

    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "contents", className)}
        {...resolveLoading(loading)}
        {...props}
        onKeyDown={(event) => {
          onKeyDown?.(event);

          if (open && event.key === "Escape") {
            setOpen(false);
            trigger.current?.focus();
          }
        }}
      >
        <Button
          type="button"
          ref={trigger}
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={menuLabel}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <Icon name="menu" size={18} />
        </Button>
        <div
          id={id}
          className={cn(
            "order-last w-full flex-col gap-1 md:order-none md:flex md:w-auto md:flex-row md:flex-wrap",
            open ? "flex" : "hidden",
          )}
          onClick={(event) => {
            if (open && (event.target as Element).closest("a")) {
              setOpen(false);
              trigger.current?.focus();
            }
          }}
        >
          {children}
        </div>
      </div>
    );
  },
);
NavbarContent.displayName = "NavbarContent";
