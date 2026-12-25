"use client";

import { forwardRef } from "react";
import { dateOrder, dateSeparator } from "../../common/date/resolver";
import { resolveFormFieldVariant, useFormField } from "../form-field";
import { SegmentedInput, type SegmentedInputSegment } from "../segmented-input";
import { DATE_SEGMENTS } from "./constants";
import { useDateField } from "./hook";
import type { DateFieldProps } from "./type";

export const DateField = forwardRef<HTMLDivElement, DateFieldProps>(
  ({ value, defaultValue = "", onValueChange, min, max, locale, name, required, invalid, disabled, ...props }, ref) => {
    const field = useDateField(value, defaultValue, onValueChange);
    const state = useFormField()?.state;
    const separator = dateSeparator(locale);
    const outside = Boolean(field.current) && Boolean((min && field.current < min) || (max && field.current > max));

    const segments = dateOrder(locale).flatMap((key, index): SegmentedInputSegment[] => [
      ...(index > 0 ? [{ kind: "literal" as const, key: `separator-${index}`, text: separator }] : []),
      { kind: "number", key, value: field.parts[key], ...DATE_SEGMENTS[key] },
    ]);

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
  },
);

DateField.displayName = "DateField";
