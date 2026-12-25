"use client";

import { forwardRef, useState } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { radiusVariants } from "../../common/radius/variants";
import { useValue } from "../../common/value/hook";
import { cn } from "../../util";
import { Button } from "../button";
import { Icon } from "../icon";
import { Popover } from "../popover";
import { TimeField, formatTime, parseTime } from "../time-field";
import { DEFAULT_STEP } from "./constants";
import { hourItems, minuteItems, periodItems, withHour, withMinute, withPeriod } from "./resolver";
import type { TimeColumnProps, TimeColumnsProps, TimePickerProps } from "./type";
import { timeOptionVariants } from "./variants";

function TimeColumn({ label, items, radius, onPick }: TimeColumnProps) {
  return (
    <div
      role="listbox"
      aria-label={label}
      className="flex h-56 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]"
    >
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="option"
          aria-selected={item.selected}
          disabled={item.disabled}
          ref={item.selected ? (element) => element?.scrollIntoView({ block: "nearest" }) : undefined}
          onClick={() => onPick(item.key)}
          className={timeOptionVariants({ radius, selected: item.selected })}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function TimeColumns({ value, hourCycle, step, min, max, bordered, radius, onValueChange }: TimeColumnsProps) {
  const time = parseTime(value);
  const allowed = (next: string) => !(min && next < min) && !(max && next > max);

  return (
    <div
      className={cn(
        "inline-flex animate-ui-fade-in divide-x divide-border bg-base text-primary",
        bordered && "border border-border",
        radiusVariants({ radius }),
      )}
    >
      <TimeColumn
        label="Hour"
        radius={radius}
        items={hourItems(hourCycle, time?.hour)}
        onPick={(key) => onValueChange(withHour(value, Number(key), hourCycle))}
      />
      <TimeColumn
        label="Minute"
        radius={radius}
        items={minuteItems(step, time?.minute).map((item) => ({
          ...item,
          disabled: !allowed(withMinute(value, Number(item.key))),
        }))}
        onPick={(key) => onValueChange(withMinute(value, Number(key)))}
      />
      {hourCycle === 12 && (
        <TimeColumn
          label="AM or PM"
          radius={radius}
          items={periodItems(time?.hour)}
          onPick={(key) => onValueChange(withPeriod(value, key))}
        />
      )}
    </div>
  );
}

export const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>((properties, ref) => {
  const {
    variant = "field",
    value,
    defaultValue = "",
    onValueChange,
    hourCycle = 24,
    step = DEFAULT_STEP,
    ...rest
  } = properties;

  const {
    min,
    max,
    placeholder = "Pick a time",
    size,
    name,
    required,
    disabled,
    invalid,
    loading,
    radius,
    ...more
  } = rest;

  const { className, "aria-label": label = "Time", ...props } = more;
  const [current, change] = useValue(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const text = formatTime(current, hourCycle);

  const columns = (bordered: boolean) => (
    <TimeColumns
      value={current}
      hourCycle={hourCycle}
      step={step}
      min={min}
      max={max}
      bordered={bordered}
      radius={radius}
      onValueChange={change}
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
      {columns(false)}
    </Popover>
  );

  const shared = { ref, className: cn(resolveLoadingClass(loading), className), ...resolveLoading(loading), ...props };
  const hidden = name && <input type="hidden" name={name} value={current} required={required} disabled={disabled} />;

  if (variant === "inline") {
    return (
      <div {...shared} className={cn("inline-flex", shared.className)}>
        {hidden}
        {columns(true)}
      </div>
    );
  }

  if (variant === "field") {
    return (
      <TimeField
        aria-label={label}
        value={current}
        onValueChange={change}
        hourCycle={hourCycle}
        min={min}
        max={max}
        name={name}
        required={required}
        disabled={disabled}
        invalid={invalid}
        size={size}
        radius={radius}
        endSlot={popover(
          <button
            type="button"
            aria-label={`Open times for ${label}`}
            disabled={disabled}
            className="ui-target -me-1 grid size-7 shrink-0 cursor-pointer place-items-center text-muted outline-none transition-colors hover:text-primary focus-visible:ring-1 focus-visible:ring-primary data-[state=open]:text-primary disabled:pointer-events-none"
          >
            <Icon name="clock" />
          </button>,
        )}
        {...shared}
      />
    );
  }

  return (
    <div {...shared} className={cn("inline-flex", shared.className)}>
      {hidden}
      {popover(
        <Button
          type="button"
          variant="outline"
          size={variant === "icon" ? ({ sm: "icon-sm", md: "icon", lg: "icon-lg" } as const)[size ?? "md"] : size}
          radius={radius}
          disabled={disabled}
          aria-label={variant === "icon" ? [label, text].filter(Boolean).join(": ") : undefined}
          aria-invalid={invalid || undefined}
          className={cn(
            variant === "button" && "min-w-32 justify-start font-normal tabular-nums",
            !text && "text-muted",
            invalid && "border-error",
          )}
        >
          <Icon name="clock" />
          {variant === "button" && (text || placeholder)}
        </Button>,
      )}
    </div>
  );
});

TimePicker.displayName = "TimePicker";
