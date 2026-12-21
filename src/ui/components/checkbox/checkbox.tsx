"use client";

import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { CheckboxProps } from "./type";
import { cn } from "../../util";
import { checkboxVariants } from "./variants";
import { resolveFormFieldVariant, useFormField } from "../form-field";

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ className, radius, variant, ...props }, ref) => {
    const state = useFormField()?.state;
    const resolvedVariant = variant ?? resolveFormFieldVariant(state, { error: "error" });

    return (
      <CheckboxPrimitive.Root
        ref={ref}
        aria-invalid={state === "error"}
        className={cn(checkboxVariants({ radius, variant: resolvedVariant }), className)}
        {...props}
      >
        <span>
          <CheckboxPrimitive.Indicator className="animate-ui-pop-in">
            <Check className="hidden size-3.5 group-data-[state=checked]:block" strokeWidth={3} />
            <Minus className="hidden size-3.5 group-data-[state=indeterminate]:block" strokeWidth={3} />
          </CheckboxPrimitive.Indicator>
        </span>
      </CheckboxPrimitive.Root>
    );
  },
);

Checkbox.displayName = "Checkbox";
