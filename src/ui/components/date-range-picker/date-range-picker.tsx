"use client";

import { forwardRef, useId, useState } from "react";
import { formatDate } from "../../common/date/resolver";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { useValue } from "../../common/value/hook";
import { cn } from "../../util";
import { Button } from "../button";
import { Calendar } from "../calendar";
import { DateField } from "../date-field";
import { Icon } from "../icon";
import { Popover } from "../popover";
import type { DateRangeFieldsProps, DateRangePanelProps, DateRangePickerProps } from "./type";

function DateRangePanel({ range, presets, bordered, calendar, radius, onRangeChange }: DateRangePanelProps) {
  return (
    <div className="flex max-w-full flex-col md:flex-row">
      {presets.length > 0 && (
        <ul className="flex flex-row flex-wrap gap-1 border-b border-border p-2 md:w-40 md:flex-col md:flex-nowrap md:border-e md:border-b-0">
          {presets.map((preset) => (
            <li key={preset.label}>
              <Button
                type="button"
                size="sm"
                radius={radius}
                variant={preset.value.start === range.start && preset.value.end === range.end ? "outline" : "ghost"}
                className="w-full justify-start text-sm"
                onClick={() => onRangeChange(preset.value)}
              >
                {preset.label}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Calendar
        mode="range"
        range={range}
        onRangeChange={onRangeChange}
        radius={radius}
        className={bordered ? undefined : "border-0"}
        {...calendar}
      />
    </div>
  );
}

function DateRangeFields({ range, field, describedBy, onRangeChange }: DateRangeFieldsProps) {
  const shared = { ...field, "aria-describedby": describedBy, className: "w-auto min-w-fit flex-1" };

  return (
    <>
      <DateField
        aria-label="Start date"
        value={range.start}
        onValueChange={(start) => onRangeChange({ ...range, start })}
        {...shared}
      />
      <Icon name="arrow-right" className="text-muted" />
      <DateField
        aria-label="End date"
        value={range.end}
        onValueChange={(end) => onRangeChange({ ...range, end })}
        {...shared}
      />
    </>
  );
}

export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>((properties, ref) => {
  const {
    variant = "field",
    value,
    defaultValue = { start: "", end: "" },
    onValueChange,
    presets = [],
    ...rest
  } = properties;

  const {
    min,
    max,
    isDateDisabled,
    weekStartsOn,
    locale,
    months = 2,
    placeholder = "Pick a date range",
    ...more
  } = rest;

  const { size, disabled, loading, radius, className, "aria-label": label = "Date range", ...props } = more;
  const [current, change] = useValue(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const id = useId();
  const invalid = Boolean(current.start && current.end && current.end < current.start);

  const text = [current.start, current.end]
    .map((date) => formatDate(date, locale))
    .filter(Boolean)
    .join(" – ");

  const panel = (bordered: boolean) => (
    <DateRangePanel
      range={current}
      presets={presets}
      bordered={bordered}
      radius={radius}
      calendar={{ min, max, isDateDisabled, weekStartsOn, locale, months }}
      onRangeChange={(range) => {
        change(range);
        setOpen(!range.end);
      }}
    />
  );

  const popover = (trigger: React.ReactElement) => (
    <Popover
      label={label}
      open={open}
      onOpenChange={setOpen}
      radius={radius}
      align="start"
      className="w-auto p-0"
      trigger={trigger}
    >
      {panel(false)}
    </Popover>
  );

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn(resolveLoadingClass(loading), "flex max-w-full flex-wrap items-center gap-2", className)}
      {...resolveLoading(loading)}
      {...props}
    >
      {variant === "field" && (
        <>
          <DateRangeFields
            range={current}
            onRangeChange={change}
            field={{ min, max, locale, disabled, size, radius, invalid: invalid || undefined }}
            describedBy={invalid ? id : undefined}
          />
          {popover(
            <Button
              type="button"
              variant="outline"
              size={size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon"}
              radius={radius}
              disabled={disabled}
              aria-label={`Open calendar for ${label}`}
            >
              <Icon name="calendar" />
            </Button>,
          )}
        </>
      )}
      {variant === "button" &&
        popover(
          <Button
            type="button"
            variant="outline"
            size={size}
            radius={radius}
            disabled={disabled}
            className={cn("min-w-56 justify-start font-normal", !text && "text-muted", invalid && "border-error")}
          >
            <Icon name="calendar" />
            {text || placeholder}
          </Button>,
        )}
      {variant === "inline" && <div className="border border-border bg-base">{panel(false)}</div>}
      {invalid && (
        <span className="w-full text-sm text-error" id={id} role="alert">
          End date must not precede start date.
        </span>
      )}
    </div>
  );
});

DateRangePicker.displayName = "DateRangePicker";
