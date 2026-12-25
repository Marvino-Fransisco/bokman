"use client";

import { Icon } from "../icon";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { CheckboxProps } from "./type";
import { cn } from "../../util";
import { checkboxVariants } from "./variants";
import { resolveFormFieldVariant, useFormField } from "../form-field";

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ loading, className, radius, variant, ...props }, ref) => {
    const state = useFormField()?.state;
    const resolvedVariant = variant ?? resolveFormFieldVariant(state, { error: "error" });

    return (
      <CheckboxPrimitive.Root
        ref={ref}
        aria-invalid={state === "error"}
        className={cn(resolveLoadingClass(loading), checkboxVariants({ radius, variant: resolvedVariant }), className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <span>
          <CheckboxPrimitive.Indicator className="animate-ui-pop-in data-[state=unchecked]:animate-ui-pop-out">
            <Icon name="check" className="size-3.5 group-data-[state=indeterminate]:hidden" strokeWidth={3} />
            <Icon name="minus" className="hidden size-3.5 group-data-[state=indeterminate]:block" strokeWidth={3} />
          </CheckboxPrimitive.Indicator>
        </span>
      </CheckboxPrimitive.Root>
    );
  },
);

Checkbox.displayName = "Checkbox";
