"use client";
import { forwardRef, useState } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useValue } from "../../common/value/hook";
import { Button } from "../button";
import { Command } from "../command";
import { Popover } from "../popover";
import { Icon } from "../icon";
import type { ComboboxProps } from "./type";

export const Combobox = forwardRef<HTMLDivElement, ComboboxProps>(
  ({ loading, label, options, value, defaultValue = "", onValueChange, disabled, name, className, ...props }, ref) => {
    const [current, change] = useValue(value, defaultValue, onValueChange);
    const [open, setOpen] = useState(false);
    const selected = options.find((item) => item.id === current);

    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "flex flex-wrap items-center gap-1", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <input type="hidden" name={name} value={current} disabled={disabled} />
        <Popover
          label={label}
          open={open}
          onOpenChange={setOpen}
          trigger={
            <Button type="button" variant="outline" disabled={disabled} aria-label={[label, selected?.label].join(" ")}>
              {selected?.label ?? label}
              <Icon name="chevron-down" size={14} />
            </Button>
          }
        >
          <Command
            label={label}
            items={options}
            selected={[current]}
            onItemSelect={(item) => {
              change(item.id);
              setOpen(false);
            }}
          />
        </Popover>
      </div>
    );
  },
);
Combobox.displayName = "Combobox";
