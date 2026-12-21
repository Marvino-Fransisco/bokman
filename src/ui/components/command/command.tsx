"use client";
import { forwardRef, useId, useState } from "react";
import { cn } from "../../util";
import { Input } from "../input";
import { Kbd } from "../kbd";
import type { CommandProps, CommandItem } from "./type";

function groupResults(items: readonly CommandItem[], query: string) {
  const groups = new Map<string, (typeof items)[number][]>();

  for (const item of items) {
    if (!item.label.toLowerCase().includes(query.trim().toLowerCase())) {
      continue;
    }

    const key = item.group ?? "";
    const entries = groups.get(key) ?? [];

    entries.push(item);
    groups.set(key, entries);
  }

  return groups;
}

function navigate(
  e: React.KeyboardEvent<HTMLInputElement>,
  length: number,
  index: number,
  setIndex: (i: number) => void,
  active: CommandItem | undefined,
  choose: (item: CommandItem) => void,
) {
  if (e.nativeEvent.isComposing) {
    return;
  }

  if (e.key === "Enter") {
    e.preventDefault();

    if (active) {
      choose(active);
    }
  }

  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();

    setIndex((Math.min(index, length - 1) + (e.key === "ArrowDown" ? 1 : -1) + length) % (length || 1));
  }
}

function option(
  item: CommandItem,
  id: string,
  active: CommandItem | undefined,
  selected: readonly string[] | undefined,
  choose: (item: CommandItem) => void,
) {
  return (
    <div
      key={item.id}
      id={id + "-" + item.id}
      role="option"
      aria-selected={selected ? selected.includes(item.id) : item === active}
      ref={(el) => {
        if (el && item === active && el.closest("[role=listbox]")?.parentElement?.contains(document.activeElement)) {
          el.scrollIntoView({ block: "nearest" });
        }
      }}
      className={cn(
        "flex ui-target cursor-pointer items-center justify-between gap-2 px-2 py-1 text-sm hover:bg-light",
        item === active && "bg-light underline",
      )}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => choose(item)}
    >
      {item.label}
      {selected?.includes(item.id) && <span aria-hidden>✓</span>}
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
    </div>
  );
}

export const Command = forwardRef<HTMLDivElement, CommandProps>(
  ({ label, items, onItemSelect, empty = "No results", selected, multiple, className, ...props }, ref) => {
    const id = useId();
    const [query, setQuery] = useState("");
    const [index, setIndex] = useState(0);
    const groups = groupResults(items, query);
    const results = Array.from(groups.values()).flat();
    const active = results[Math.min(index, results.length - 1)];

    const choose = (item: (typeof items)[number]) => {
      item.action?.();
      onItemSelect?.(item);
    };

    return (
      <div ref={ref} className={cn("flex min-w-0 flex-col gap-1", className)} {...props}>
        <Input
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-label={label}
          placeholder={label}
          aria-controls={id}
          aria-expanded={true}
          aria-activedescendant={active && id + "-" + active.id}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={(e) => navigate(e, results.length, index, setIndex, active, choose)}
        />
        <div
          id={id}
          role="listbox"
          aria-label={label}
          aria-multiselectable={multiple}
          className="max-h-64 overflow-auto"
        >
          {Array.from(groups, ([group, entries]) => (
            <div key={group} role={group ? "group" : "presentation"} aria-label={group || undefined}>
              {group && <div className="px-2 py-1 text-xs text-muted">{group}</div>}
              {entries.map((item) => option(item, id, active, selected, choose))}
            </div>
          ))}
        </div>
        {!results.length && <div role="status">{empty}</div>}
      </div>
    );
  },
);
Command.displayName = "Command";
