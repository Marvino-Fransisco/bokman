"use client";

import { DropdownMenu as DropdownMenuPrimitive, Slot } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { radiusVariants } from "../../common/radius/variants";
import { cn } from "../../util";
import { Icon } from "../icon";
import { follow, isPlainClick, resolveElement, resolveLink } from "./resolver";
import type { BreadcrumbItemProps, BreadcrumbMenuProps } from "./type";
import { breadcrumbItemVariants, breadcrumbMenuItemVariants } from "./variants";

function BreadcrumbMenu({ label, items, radius, onNavigate }: BreadcrumbMenuProps) {
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger
        aria-label={label}
        className={cn(
          "group/menu ui-target inline-grid size-5 cursor-pointer place-items-center text-muted transition-colors duration-150 outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-primary data-[state=open]:text-primary",
          radiusVariants({ radius }),
        )}
      >
        <Icon
          name="chevron-down"
          size={14}
          className="transition-transform duration-200 group-data-[state=open]/menu:rotate-180 motion-reduce:transition-none"
        />
      </DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align="start"
          sideOffset={6}
          className={cn(
            "z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-44 overflow-y-auto border border-border bg-base p-1 text-primary shadow-md",
            "origin-(--radix-dropdown-menu-content-transform-origin) animate-ui-pop-in data-[state=closed]:animate-ui-pop-out",
            radiusVariants({ radius }),
          )}
        >
          {items.map((item) => (
            <DropdownMenuPrimitive.Item
              key={item.id}
              disabled={item.disabled}
              aria-current={item.current ? "page" : undefined}
              onSelect={() => {
                item.onSelect?.();
                follow(item.href, item.open ?? "same-tab", onNavigate);
              }}
              className={breadcrumbMenuItemVariants({ radius })}
            >
              {item.icon && <Icon name={item.icon} size={14} className="text-muted" />}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.current && <Icon name="check" size={14} />}
              {item.open && item.open !== "same-tab" && <Icon name="arrow-up-right" size={12} className="text-muted" />}
            </DropdownMenuPrimitive.Item>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

export const BreadcrumbItem = forwardRef<HTMLAnchorElement, BreadcrumbItemProps>((properties, ref) => {
  const {
    className,
    radius,
    current = false,
    asChild = false,
    open = "same-tab",
    icon,
    menu,
    loading,
    ...rest
  } = properties;

  const { menuLabel = "More pages", onNavigate, onClick, children, href, ...props } = rest;
  const Element = asChild ? Slot.Root : resolveElement(href, onClick);
  const external = open === "new-tab" && !onNavigate;
  const { handled, linked } = resolveLink({ href, asChild, external, open, onNavigate, onClick });

  return (
    <li className="group inline-flex animate-ui-fade-in items-center gap-1">
      <Element
        ref={ref}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        aria-current={current ? "page" : undefined}
        onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
          onClick?.(event);

          if (handled && isPlainClick(event) && !event.defaultPrevented) {
            event.preventDefault();
            follow(href, open, onNavigate);
          }
        }}
        className={cn(
          resolveLoadingClass(loading),
          breadcrumbItemVariants({ radius, current: current || !linked }),
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {icon && <Icon name={icon} size={14} />}
            {children}
            {open !== "same-tab" && <Icon name="arrow-up-right" size={12} className="opacity-70" />}
          </>
        )}
      </Element>
      {menu && menu.length > 0 && (
        <BreadcrumbMenu label={menuLabel} items={menu} radius={radius} onNavigate={onNavigate} />
      )}
      <Icon name="chevron-right" size={14} className="text-muted group-last:hidden" />
    </li>
  );
});

BreadcrumbItem.displayName = "BreadcrumbItem";
