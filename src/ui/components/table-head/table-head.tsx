"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { radiusVariants } from "../../common/radius/variants";
import { cn } from "../../util";
import { Icon } from "../icon";
import { SORT_ACTIONS, SORT_ICONS } from "./constants";
import type { TableHeadActionProps, TableHeadMenuProps, TableHeadProps } from "./type";
import { tableHeadActionVariants, tableHeadTriggerVariants } from "./variants";

function TableHeadAction({ icon, active, disabled, radius, children, onSelect }: TableHeadActionProps) {
  return (
    <PopoverPrimitive.Close asChild>
      <button
        type="button"
        role="menuitem"
        disabled={disabled}
        onClick={onSelect}
        className={tableHeadActionVariants({ radius, active })}
      >
        <Icon name={icon} size={14} className="text-muted" />
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {active && <Icon name="check" size={14} />}
      </button>
    </PopoverPrimitive.Close>
  );
}

function TableHeadMenu(properties: TableHeadMenuProps) {
  const { label, children, radius, sort = "none", onSortChange, filter = "", onFilterChange } = properties;
  const { filterPlaceholder = "Filter", onHide, menuItems = [] } = properties;
  const active = sort !== "none" || filter !== "";

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger aria-label={label} className={tableHeadTriggerVariants({ radius, active })}>
        {children}
        {sort !== "none" && <Icon name={SORT_ICONS[sort]} size={14} className="animate-ui-pop-in" />}
        {filter !== "" && <Icon name="filter" size={12} className="animate-ui-pop-in" />}
        <Icon
          name="chevron-down"
          size={14}
          className="opacity-60 transition-transform duration-200 group-data-[state=open]/head:rotate-180 motion-reduce:transition-none"
        />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          role="menu"
          align="start"
          sideOffset={6}
          className={cn(
            "z-50 flex w-56 max-w-[calc(100vw-1rem)] flex-col gap-1 border border-border bg-base p-1 text-primary shadow-md outline-none",
            "origin-(--radix-popover-content-transform-origin) animate-ui-pop-in data-[state=closed]:animate-ui-pop-out",
            radiusVariants({ radius }),
          )}
        >
          {onFilterChange && (
            <label className="flex items-center gap-2 border-b border-border px-2 pb-1 text-muted focus-within:text-primary">
              <Icon name="filter" size={14} />
              <input
                type="text"
                role="searchbox"
                aria-label={filterPlaceholder}
                placeholder={filterPlaceholder}
                autoComplete="off"
                value={filter}
                onChange={(event) => onFilterChange(event.target.value)}
                className="ui-target h-8 w-full min-w-0 bg-transparent text-sm font-normal text-primary outline-none placeholder:text-muted"
              />
            </label>
          )}
          {onSortChange &&
            SORT_ACTIONS.map((action) => (
              <TableHeadAction
                key={action.sort}
                icon={action.icon}
                radius={radius}
                active={sort === action.sort}
                onSelect={() => onSortChange(sort === action.sort ? "none" : action.sort)}
              >
                {action.label}
              </TableHeadAction>
            ))}
          {active && (
            <TableHeadAction
              icon="x"
              radius={radius}
              onSelect={() => {
                onSortChange?.("none");
                onFilterChange?.("");
              }}
            >
              Clear sort and filter
            </TableHeadAction>
          )}
          {onHide && (
            <TableHeadAction icon="eye-off" radius={radius} onSelect={onHide}>
              Hide column
            </TableHeadAction>
          )}
          {menuItems.map((item) => (
            <TableHeadAction
              key={item.id}
              icon={item.icon ?? "circle"}
              radius={radius}
              disabled={item.disabled}
              onSelect={item.onSelect}
            >
              {item.label}
            </TableHeadAction>
          ))}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>((properties, ref) => {
  const { className, radius, sort = "none", onSort, menu = false, menuLabel, loading, children, ...rest } = properties;
  const { onSortChange, filter, onFilterChange, filterPlaceholder, onHide, menuItems, ...props } = rest;
  const sortable = Boolean(onSort ?? onSortChange);
  const options = { sort, onSortChange, filter, onFilterChange, filterPlaceholder, onHide, menuItems };

  return (
    <th
      ref={ref}
      scope="col"
      aria-sort={sortable ? sort : undefined}
      className={cn(resolveLoadingClass(loading), "px-3 py-2 align-middle font-medium text-muted", className)}
      {...resolveLoading(loading)}
      {...props}
    >
      {menu && (
        <TableHeadMenu label={menuLabel ?? "Column options"} radius={radius} {...options}>
          {children}
        </TableHeadMenu>
      )}
      {!menu && onSort && (
        <button
          type="button"
          onClick={onSort}
          className={tableHeadTriggerVariants({ radius, active: sort !== "none" })}
        >
          {children}
          <Icon name={SORT_ICONS[sort]} size={14} />
        </button>
      )}
      {!menu && !onSort && children}
    </th>
  );
});

TableHead.displayName = "TableHead";
