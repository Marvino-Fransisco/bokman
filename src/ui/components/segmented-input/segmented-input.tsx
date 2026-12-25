"use client";

import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { MIN_WIDTH, PLACEHOLDER_SCALE } from "./constants";
import { resolveKey } from "./resolver";
import type { SegmentedInputFieldProps, SegmentedInputProps } from "./type";
import { segmentedInputVariants } from "./variants";

function focusSibling(element: HTMLElement, step: number) {
  const fields = [...(element.closest("[data-segments]")?.querySelectorAll<HTMLElement>("[data-segment]") ?? [])];

  fields[fields.indexOf(element) + step]?.focus();
}

function Field({ segment, disabled, onValueChange }: SegmentedInputFieldProps) {
  const numeric = segment.kind === "number" ? segment : undefined;

  const width = Math.max(
    segment.value ? 0 : segment.placeholder.length * PLACEHOLDER_SCALE,
    segment.value.length + 1,
    MIN_WIDTH,
  );

  return (
    <input
      data-segment=""
      type="text"
      role="spinbutton"
      inputMode={numeric ? "numeric" : "text"}
      autoComplete="off"
      aria-label={segment.label}
      aria-valuenow={numeric && segment.value ? Number(segment.value) : undefined}
      aria-valuemin={numeric?.min}
      aria-valuemax={numeric?.max}
      aria-valuetext={segment.value || "Empty"}
      disabled={disabled}
      placeholder={segment.placeholder}
      value={segment.value}
      onChange={(event) => {
        if (numeric) {
          onValueChange(event.target.value.replace(/\D/g, "").slice(-numeric.length));
        }
      }}
      onKeyDown={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.key === "Tab") {
          return;
        }

        const edit = resolveKey(segment, event.key);

        event.preventDefault();

        if (edit.value !== undefined) {
          onValueChange(edit.value);
        }

        if (edit.move) {
          focusSibling(event.currentTarget, edit.move);
        }
      }}
      onFocus={(event) => event.target.select()}
      className="ui-target w-(--width) cursor-text bg-transparent px-0.5 text-center caret-transparent outline-none placeholder:text-muted focus:bg-light focus:text-primary disabled:cursor-not-allowed"
      style={{ "--width": `${width}ch` } as React.CSSProperties}
    />
  );
}

export const SegmentedInput = forwardRef<HTMLDivElement, SegmentedInputProps>(
  (
    {
      segments,
      onSegmentChange,
      disabled,
      invalid,
      startSlot,
      endSlot,
      loading,
      className,
      radius,
      variant,
      size,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        role="group"
        data-segments=""
        aria-disabled={disabled || undefined}
        aria-invalid={invalid || undefined}
        className={cn(
          resolveLoadingClass(loading),
          segmentedInputVariants({ radius, size, variant: invalid ? "error" : variant }),
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        {startSlot}
        <span className="flex min-w-0 flex-1 items-center gap-0.5">
          {segments.map((segment) =>
            segment.kind === "literal" ? (
              <span key={segment.key} aria-hidden className="text-muted select-none">
                {segment.text}
              </span>
            ) : (
              <Field
                key={segment.key}
                segment={segment}
                disabled={disabled}
                onValueChange={(value) => onSegmentChange(segment.key, value)}
              />
            ),
          )}
        </span>
        {endSlot}
      </div>
    );
  },
);

SegmentedInput.displayName = "SegmentedInput";
