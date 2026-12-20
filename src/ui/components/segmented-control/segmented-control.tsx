"use client";
import { forwardRef, useState } from "react";
import { cn } from "../../util";
import { ToggleGroup } from "../toggle-group";
import type { SegmentedControlProps } from "./type";

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  ({ value, defaultValue, onValueChange, className, ...props }, ref) => {
    const [selected, setSelected] = useState(defaultValue ?? "");

    return (
      <ToggleGroup
        type="single"
        ref={ref}
        className={cn("gap-0 border border-border bg-base p-1", className)}
        value={value ?? selected}
        onValueChange={(next) => {
          if (next) {
            setSelected(next);
            onValueChange?.(next);
          }
        }}
        {...props}
      />
    );
  },
);
SegmentedControl.displayName = "SegmentedControl";
