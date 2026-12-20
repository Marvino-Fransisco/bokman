"use client";

import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { radiusVariants } from "../../common/radius/variants";
import { resolveFormFieldVariant, useFormField } from "../form-field";
import type { SelectProps } from "./type";
import { selectVariants } from "./variants";

export const Select = forwardRef<HTMLButtonElement, SelectProps>((properties, ref) => {
  const { options, placeholder, value, defaultValue, onValueChange, name, required, disabled, ...rest } = properties;
  const { className, radius, variant, size, ...props } = rest;
  const state = useFormField()?.state;
  const resolvedVariant = variant ?? resolveFormFieldVariant(state, { error: "error" });
  const root = { value, defaultValue, onValueChange, name, required, disabled };

  return (
    <SelectPrimitive.Root {...root}>
      <SelectPrimitive.Trigger
        ref={ref}
        aria-invalid={state === "error"}
        className={cn(selectVariants({ radius, variant: resolvedVariant, size }), className)}
        {...props}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <ChevronDown
            size={16}
            className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className={cn(
            "z-50 origin-(--radix-select-content-transform-origin) animate-ui-pop-in max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden border border-border bg-popover text-popover-foreground shadow-md",
            radiusVariants({ radius }),
          )}
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  radiusVariants({ radius }),
                  "flex cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-sm outline-none select-none",
                  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground active:bg-accent/70",
                  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                )}
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check size={14} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
});

Select.displayName = "Select";
