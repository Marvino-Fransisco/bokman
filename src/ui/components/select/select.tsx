"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import { forwardRef, useId, useState } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { radiusVariants } from "../../common/radius/variants";
import { useValue } from "../../common/value/hook";
import { cn } from "../../util";
import { resolveFormFieldVariant, useFormField } from "../form-field";
import { Icon } from "../icon";
import { SEARCH_DEBOUNCE, SKELETON_ROWS } from "./constants";
import { useSelectNavigation, useSelectSearch } from "./hook";
import { omitOwn } from "./resolver";
import type { SelectListProps, SelectOption, SelectProps, SelectSearchFieldProps } from "./type";
import { selectOptionVariants, selectVariants } from "./variants";

function SelectSearchField({ id, label, query, busy, onQueryChange }: SelectSearchFieldProps) {
  return (
    <label className="flex items-center gap-2 border-b border-border px-3 text-muted focus-within:text-primary">
      <Icon name={busy ? "loader" : "search"} size={14} className={cn(busy && "animate-spin")} />
      <input
        type="text"
        role="searchbox"
        aria-label={label}
        aria-controls={id}
        autoComplete="off"
        spellCheck={false}
        placeholder={label}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="ui-target h-9 w-full min-w-0 bg-transparent text-sm text-primary outline-none placeholder:text-muted"
      />
    </label>
  );
}

function SelectList(properties: SelectListProps) {
  const { id, items, value, active, status, focusable, emptyMessage, errorMessage, radius } = properties;
  const { onActiveChange, onPick } = properties;
  const waiting = status === "loading" && items.length === 0;

  return (
    <div
      id={id}
      role="listbox"
      tabIndex={focusable ? 0 : -1}
      aria-busy={status === "loading" || undefined}
      aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
      className="max-h-64 overflow-y-auto overscroll-contain p-1 outline-none"
    >
      {waiting &&
        SKELETON_ROWS.map((width) => (
          <div key={width} aria-hidden className="px-2 py-2">
            <div className="ui-skeleton h-3.5 w-(--width)" style={{ "--width": `${width}%` } as React.CSSProperties} />
          </div>
        ))}
      {status === "error" && (
        <div role="alert" className="px-2 py-3 text-sm text-error">
          {errorMessage}
        </div>
      )}
      {status === "idle" && items.length === 0 && (
        <div role="status" className="px-2 py-3 text-sm text-muted">
          {emptyMessage}
        </div>
      )}
      {items.map((option, index) => (
        <div
          key={option.value}
          id={`${id}-${index}`}
          role="option"
          aria-selected={option.value === value}
          aria-disabled={option.disabled || undefined}
          data-active={index === active}
          ref={index === active ? (element) => element?.scrollIntoView({ block: "nearest" }) : undefined}
          onPointerMove={() => onActiveChange(index)}
          onClick={() => onPick(option)}
          className={cn(selectOptionVariants({ radius }), status === "loading" && "opacity-60")}
        >
          <span className="flex min-w-0 flex-col">
            <span className="truncate">{option.label}</span>
            {option.description && (
              <span className="truncate text-xs font-normal text-muted">{option.description}</span>
            )}
          </span>
          {option.value === value && <Icon name="check" size={14} className="animate-ui-pop-in" />}
        </div>
      ))}
    </div>
  );
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>((properties, ref) => {
  const { options = [], value, defaultValue = "", onValueChange, placeholder, name, required, clearable } = properties;
  const { searchable = true, searchPlaceholder = "Search", onSearch, debounce = SEARCH_DEBOUNCE } = properties;
  const { emptyMessage = "No results", errorMessage = "Could not load the options" } = properties;
  const { open: openProp, defaultOpen = false, onOpenChange, loading, className, radius, variant, size } = properties;
  const { disabled, ...props } = omitOwn(properties);
  const id = useId();
  const state = useFormField()?.state;
  const [current, change] = useValue(value, defaultValue, onValueChange);
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange);
  const [picked, setPicked] = useState<SelectOption>();
  const search = useSelectSearch({ options, onSearch, debounce });

  const pick = (option: SelectOption) => {
    setPicked(option);
    change(option.value);
    toggle(false);
  };

  const navigation = useSelectNavigation({ items: search.items, typeahead: !searchable, onPick: pick });

  const selected =
    search.known.find((option) => option.value === current) ?? (picked?.value === current ? picked : undefined);

  function toggle(next: boolean) {
    setOpen(next);
    navigation.setActive(-1);

    if (next && onSearch) {
      search.start();
    } else if (!next) {
      search.stop();
    }
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={toggle}>
      <div className="relative flex w-full min-w-0">
        {name && <input type="hidden" name={name} value={current} required={required} disabled={disabled} />}
        <PopoverPrimitive.Trigger
          ref={ref}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-controls={id}
          aria-invalid={state === "error"}
          aria-required={required}
          data-placeholder={selected ? undefined : ""}
          disabled={disabled}
          className={cn(
            resolveLoadingClass(loading),
            selectVariants({ radius, size, variant: variant ?? resolveFormFieldVariant(state, { error: "error" }) }),
            clearable && current && "pe-14",
            className,
          )}
          {...resolveLoading(loading)}
          {...props}
        >
          <span className="truncate">{selected?.label ?? (current || placeholder)}</span>
          <Icon
            name="chevron-down"
            className="text-muted transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          />
        </PopoverPrimitive.Trigger>
        {clearable && current && !disabled && !loading && (
          <button
            type="button"
            aria-label="Clear"
            onClick={() => change("")}
            className={cn(
              "ui-target absolute inset-y-0 end-8 my-auto grid size-6 animate-ui-fade-in cursor-pointer place-items-center text-muted transition-colors duration-150 outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-primary",
              radiusVariants({ radius }),
            )}
          >
            <Icon name="x" size={14} />
          </button>
        )}
      </div>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          ref={search.watch}
          onKeyDown={navigation.onKeyDown}
          className={cn(
            "z-50 w-(--radix-popover-trigger-width) max-w-[calc(100vw-1rem)] min-w-48 overflow-hidden border border-border bg-base text-primary shadow-md outline-none",
            "origin-(--radix-popover-content-transform-origin) animate-ui-pop-in data-[state=closed]:animate-ui-pop-out",
            radiusVariants({ radius }),
          )}
        >
          {searchable && (
            <SelectSearchField
              id={id}
              label={searchPlaceholder}
              query={search.query}
              busy={search.status === "loading"}
              onQueryChange={(text) => {
                search.search(text);
                navigation.setActive(-1);
              }}
            />
          )}
          <SelectList
            id={id}
            items={search.items}
            value={current}
            active={navigation.active}
            status={search.status}
            focusable={!searchable}
            emptyMessage={emptyMessage}
            errorMessage={errorMessage}
            radius={radius}
            onActiveChange={navigation.setActive}
            onPick={(option) => !option.disabled && pick(option)}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
});

Select.displayName = "Select";
