"use client";

import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { DropdownMenuProps } from "./type";
import { dropdownMenuItemVariants } from "./variants";

export const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(
  ({ trigger, items, className, sideOffset = 4, ...props }, ref) => {
    return (
      <DropdownMenuPrimitive.Root>
        <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content
            ref={ref}
            sideOffset={sideOffset}
            className={cn(
              "z-50 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md",
              "origin-(--radix-dropdown-menu-content-transform-origin) animate-ui-pop-in data-[state=closed]:animate-ui-pop-out",
              className,
            )}
            {...props}
          >
            {items.map(({ id, label, onSelect, disabled, variant }) => (
              <DropdownMenuPrimitive.Item
                key={id}
                disabled={disabled}
                onSelect={onSelect}
                className={dropdownMenuItemVariants({ variant })}
              >
                {label}
              </DropdownMenuPrimitive.Item>
            ))}
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuPrimitive.Root>
    );
  },
);

DropdownMenu.displayName = "DropdownMenu";
