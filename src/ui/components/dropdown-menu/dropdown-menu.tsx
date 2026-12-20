"use client";

import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import type { DropdownMenuProps } from "./type";
import { dropdownMenuItemVariants } from "./variants";

export const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(
  ({ trigger, items, className, radius, sideOffset = 4, ...props }, ref) => {
    return (
      <DropdownMenuPrimitive.Root>
        <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content
            ref={ref}
            sideOffset={sideOffset}
            className={cn(
              "z-50 min-w-40 border border-border bg-popover p-1 text-popover-foreground shadow-md",
              "origin-(--radix-dropdown-menu-content-transform-origin) animate-ui-pop-in data-[state=closed]:animate-ui-pop-out",
              radiusVariants({ radius }),
              className,
            )}
            {...props}
          >
            {items.map(({ id, label, onSelect, disabled, variant, radius: itemRadius }) => (
              <DropdownMenuPrimitive.Item
                key={id}
                disabled={disabled}
                onSelect={onSelect}
                className={dropdownMenuItemVariants({ variant, radius: itemRadius ?? radius })}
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
