"use client";
import { Icon } from "../icon";
import { forwardRef, useId } from "react";
import { cn } from "../../util";
import { Input } from "../input";
import { Kbd } from "../kbd";
import { useCommand } from "./hook";
import type { CommandItem, CommandProps } from "./type";

function content(item: CommandItem, checked: boolean) {
  return (
    <>
      {item.icon && (
        <span aria-hidden className="shrink-0">
          {item.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{item.label}</span>
        {item.description && <span className="truncate text-xs text-muted">{item.description}</span>}
      </span>
      {checked && <span aria-hidden>✓</span>}
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
      {item.children && <Icon name="chevron-right" size={14} aria-hidden className="shrink-0 text-muted" />}
    </>
  );
}

function option(
  item: CommandItem,
  id: string,
  active: CommandItem | undefined,
  props: Pick<CommandProps, "selected" | "renderItem">,
  choose: (item: CommandItem, modifier: boolean) => void,
) {
  const checked = props.selected?.includes(item.id) ?? false;

  return (
    <div
      key={item.id}
      id={id + "-" + item.id}
      role="option"
      aria-selected={props.selected ? checked : item === active}
      ref={(el) => {
        if (el && item === active && el.closest("[role=listbox]")?.parentElement?.contains(document.activeElement)) {
          el.scrollIntoView({ block: "nearest" });
        }
      }}
      className={cn(
        "flex ui-target cursor-pointer items-center justify-between gap-2 px-2 py-1 text-sm transition-colors duration-100 hover:bg-light",
        item === active && "bg-light underline",
      )}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => choose(item, e.metaKey || e.ctrlKey)}
    >
      {props.renderItem ? props.renderItem(item, item === active) : content(item, checked)}
    </div>
  );
}

export const Command = forwardRef<HTMLDivElement, CommandProps>(
  (
    {
      label,
      items,
      onItemSelect,
      empty = "No results",
      selected,
      multiple,
      onSearch,
      filter = true,
      loading = false,
      recent,
      renderItem,
      preview,
      footer,
      className,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    const command = useCommand({ items, onItemSelect, onSearch, filter, recent });
    const { active, parents, groups } = command;
    const panel = active && preview?.(active);

    return (
      <div ref={ref} className={cn("flex min-w-0 flex-col gap-1", className)} {...props}>
        {parents.length > 0 && (
          <button
            type="button"
            onClick={command.back}
            className="ui-press ui-target inline-flex cursor-pointer items-center gap-1 self-start px-2 text-xs text-muted outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-primary"
          >
            <span aria-hidden>←</span>
            <span className="sr-only">Back from</span>
            {parents.map((parent) => parent.label).join(" / ")}
          </button>
        )}
        <Input
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-label={label}
          placeholder={parents.at(-1)?.label ?? label}
          aria-controls={id}
          aria-expanded={true}
          aria-activedescendant={active && id + "-" + active.id}
          value={command.query}
          onChange={(e) => command.search(e.target.value)}
          onKeyDown={command.onKeyDown}
        />
        <div className={cn("grid min-w-0 gap-2", panel && "md:grid-cols-2")}>
          <div
            id={id}
            role="listbox"
            aria-label={label}
            aria-busy={loading || undefined}
            aria-multiselectable={multiple}
            className="max-h-64 overflow-auto"
          >
            {Array.from(groups, ([group, entries]) => (
              <div key={group} role={group ? "group" : "presentation"} aria-label={group || undefined}>
                {group && <div className="px-2 py-1 text-xs text-muted">{group}</div>}
                {entries.map((item) => option(item, id, active, { selected, renderItem }, command.choose))}
              </div>
            ))}
          </div>
          {panel && (
            <div
              aria-live="polite"
              className="hidden max-h-64 overflow-auto border-s border-border ps-3 text-sm md:block"
            >
              {panel}
            </div>
          )}
        </div>
        {loading && (
          <div role="status" className="px-2 text-sm text-muted">
            Searching…
          </div>
        )}
        {!loading && !command.results.length && <div role="status">{empty}</div>}
        {footer && (
          <div className="flex flex-wrap items-center gap-3 border-t border-border px-2 pt-2 text-xs text-muted">
            {footer}
          </div>
        )}
      </div>
    );
  },
);
Command.displayName = "Command";
