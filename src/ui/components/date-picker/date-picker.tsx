"use client";

import { forwardRef, useState } from "react";
import { formatDate } from "../../common/date/resolver";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { useValue } from "../../common/value/hook";
import { cn } from "../../util";
import { Button } from "../button";
import { Calendar } from "../calendar";
import { DateField } from "../date-field";
import { Icon } from "../icon";
import { Popover } from "../popover";
import type { DatePickerProps } from "./type";

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>((properties, ref) => {
  const { variant = "field", value, defaultValue = "", onValueChange, min, max, isDateDisabled, ...rest } = properties;
  const { weekStartsOn, locale, placeholder = "Pick a date", format, size, name, required, disabled, ...more } = rest;
  const { invalid, closeOnSelect = true, loading, radius, className, "aria-label": label = "Date", ...props } = more;
  const [current, change] = useValue(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const text = formatDate(current, locale, format);

  const calendar = (
    <Calendar
      value={current}
      min={min}
      max={max}
      isDateDisabled={isDateDisabled}
      weekStartsOn={weekStartsOn}
      locale={locale}
      radius={radius}
      className={variant === "inline" ? undefined : "border-0"}
      onValueChange={(date) => {
        change(date);
        setOpen(!closeOnSelect);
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
      {calendar}
    </Popover>
  );

  const shared = { ref, className: cn(resolveLoadingClass(loading), className), ...resolveLoading(loading), ...props };
  const hidden = name && <input type="hidden" name={name} value={current} required={required} disabled={disabled} />;

  if (variant === "inline") {
    return (
      <div {...shared} className={cn("inline-flex", shared.className)}>
        {hidden}
        {calendar}
      </div>
    );
  }

  if (variant === "field") {
    return (
      <DateField
        aria-label={label}
        value={current}
        onValueChange={change}
        min={min}
        max={max}
        locale={locale}
        name={name}
        required={required}
        disabled={disabled}
        invalid={invalid}
        size={size}
        radius={radius}
        endSlot={popover(
          <button
            type="button"
            aria-label={`Open calendar for ${label}`}
            disabled={disabled}
            className="ui-target -me-1 grid size-7 shrink-0 cursor-pointer place-items-center text-muted outline-none transition-colors hover:text-primary focus-visible:ring-1 focus-visible:ring-primary data-[state=open]:text-primary disabled:pointer-events-none"
          >
            <Icon name="calendar" />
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
            variant === "button" && "min-w-40 justify-start font-normal",
            !text && "text-muted",
            invalid && "border-error",
          )}
        >
          <Icon name="calendar" />
          {variant === "button" && (text || placeholder)}
        </Button>,
      )}
    </div>
  );
});

DatePicker.displayName = "DatePicker";
