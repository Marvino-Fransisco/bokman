"use client";

import { forwardRef } from "react";
import { resolveFormFieldVariant, useFormField } from "../form-field";
import { SegmentedInput, type SegmentedInputSegment } from "../segmented-input";
import { HALF_DAY, LAST_HOUR, LAST_MINUTE, PERIODS } from "./constants";
import { useTimeField } from "./hook";
import type { TimeFieldProps } from "./type";

export const TimeField = forwardRef<HTMLDivElement, TimeFieldProps>((properties, ref) => {
  const {
    value,
    defaultValue = "",
    onValueChange,
    hourCycle = 24,
    min,
    max,
    name,
    required,
    invalid,
    disabled,
    ...props
  } = properties;

  const field = useTimeField(value, defaultValue, hourCycle, onValueChange);
  const state = useFormField()?.state;
  const outside = Boolean(field.current) && Boolean((min && field.current < min) || (max && field.current > max));
  const hours = hourCycle === 24 ? { min: 0, max: LAST_HOUR } : { min: 1, max: HALF_DAY };

  const segments: SegmentedInputSegment[] = [
    { kind: "number", key: "hour", label: "Hour", value: field.parts.hour, ...hours, length: 2, placeholder: "hh" },
    { kind: "literal", key: "colon", text: ":" },
    {
      kind: "number",
      key: "minute",
      label: "Minute",
      value: field.parts.minute,
      min: 0,
      max: LAST_MINUTE,
      length: 2,
      placeholder: "mm",
    },
    ...(hourCycle === 12
      ? [
          {
            kind: "choice" as const,
            key: "period",
            label: "AM or PM",
            value: field.parts.period,
            options: PERIODS,
            placeholder: "AM",
          },
        ]
      : []),
  ];

  return (
    <>
      {name && <input type="hidden" name={name} value={field.current} required={required} disabled={disabled} />}
      <SegmentedInput
        ref={ref}
        segments={segments}
        disabled={disabled}
        invalid={invalid ?? (outside || field.incomplete || resolveFormFieldVariant(state, { error: true }))}
        onSegmentChange={field.edit}
        {...props}
      />
    </>
  );
});

TimeField.displayName = "TimeField";
