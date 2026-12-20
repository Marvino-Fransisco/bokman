"use client";
import { forwardRef, useState } from "react";
import { cn } from "../../util";
import { useValue } from "../../common/value/hook";
import { Button } from "../button";
import { Command } from "../command";
import { Popover } from "../popover";
import { ChevronDown } from "lucide-react";
import type { ComboboxProps } from "./type";

export const Combobox = forwardRef<HTMLDivElement, ComboboxProps>(
  ({ label, options, value, defaultValue = "", onValueChange, disabled, name, className, ...props }, ref) => {
    const [current, change] = useValue(value, defaultValue, onValueChange);
    const [open, setOpen] = useState(false);
    const selected = options.find((item) => item.id === current);

    return (
      <div ref={ref} className={cn("flex flex-wrap items-center gap-1", className)} {...props}>
        <input type="hidden" name={name} value={current} disabled={disabled} />
        <Popover
          label={label}
          open={open}
          onOpenChange={setOpen}
          trigger={
            <Button type="button" variant="outline" disabled={disabled} aria-label={[label, selected?.label].join(" ")}>
              {selected?.label ?? label}
              <ChevronDown size={14} />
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
