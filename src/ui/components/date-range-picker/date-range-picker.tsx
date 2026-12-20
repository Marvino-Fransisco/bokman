"use client";
import { forwardRef, useId } from "react";
import { cn } from "../../util";
import { useValue } from "../../common/value/hook";
import { DatePicker } from "../date-picker";
import { Button } from "../button";
import type { DateRangePickerProps } from "./type";

export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
  (
    { value, defaultValue = { start: "", end: "" }, onValueChange, presets = [], disabled, className, ...props },
    ref,
  ) => {
    const [current, change] = useValue(value, defaultValue, onValueChange);
    const id = useId();
    const invalid = Boolean(current.start && current.end && current.end < current.start);

    return (
      <div ref={ref} className={cn("flex flex-wrap items-end gap-2", className)} {...props}>
        <label className="text-sm">
          Start date
          <DatePicker
            value={current.start}
            disabled={disabled}
            max={current.end || undefined}
            aria-invalid={invalid}
            aria-describedby={invalid ? id : undefined}
            onChange={(e) => change({ ...current, start: e.target.value })}
          />
        </label>
        <label className="text-sm">
          End date
          <DatePicker
            value={current.end}
            disabled={disabled}
            min={current.start || undefined}
            aria-invalid={invalid}
            aria-describedby={invalid ? id : undefined}
            onChange={(e) => change({ ...current, end: e.target.value })}
          />
        </label>
        {presets.map((preset) => (
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            key={preset.label}
            onClick={() => change(preset.value)}
          >
            {preset.label}
          </Button>
        ))}
        {invalid && (
          <span className="text-sm text-error" id={id} role="alert">
            End date must not precede start date.
          </span>
        )}
      </div>
    );
  },
);
DateRangePicker.displayName = "DateRangePicker";
