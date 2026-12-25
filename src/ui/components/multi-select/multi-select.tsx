"use client";
import { forwardRef, useState } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useValue } from "../../common/value/hook";
import { Button } from "../button";
import { Command } from "../command";
import { Popover } from "../popover";
import { Icon } from "../icon";
import type { MultiSelectProps } from "./type";

export const MultiSelect = forwardRef<HTMLDivElement, MultiSelectProps>(
  ({ loading, label, options, value, defaultValue = [], onValueChange, disabled, name, className, ...props }, ref) => {
    const [current, change] = useValue(value, defaultValue, onValueChange);
    const [open, setOpen] = useState(false);

    const toggle = (id: string) =>
      change(current.includes(id) ? current.filter((key) => key !== id) : [...current, id]);

    const entries = options.filter((item) => current.includes(item.id));

    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "flex flex-wrap items-center gap-1", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {entries.map((item) => (
          <Button
            type="button"
            disabled={disabled}
            key={item.id}
            variant="outline"
            className="animate-ui-pop-in"
            aria-label={"Remove " + item.label}
            onClick={() => toggle(item.id)}
          >
            {item.label} ×
          </Button>
        ))}
        {current.map((id) => (
          <input key={id} type="hidden" name={name} value={id} disabled={disabled} />
        ))}
        <Popover
          label={label}
          open={open}
          onOpenChange={setOpen}
          trigger={
            <Button type="button" variant="outline" disabled={disabled} aria-label={label}>
              {label}
              <Icon name="chevron-down" size={14} />
            </Button>
          }
        >
          <Command
            label={label}
            items={options}
            selected={current}
            multiple
            onItemSelect={(item) => {
              toggle(item.id);
            }}
          />
        </Popover>
      </div>
    );
  },
);
MultiSelect.displayName = "MultiSelect";
