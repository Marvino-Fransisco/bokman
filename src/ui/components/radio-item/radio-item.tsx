"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { RadioItemProps } from "./type";
import { cn } from "../../util";
import { radioVariants } from "./variants";
import { resolveFormFieldVariant, useFormField } from "../form-field";

export const RadioItem = forwardRef<HTMLButtonElement, RadioItemProps>(
  ({ className, radius, variant, ...props }, ref) => {
    const state = useFormField()?.state;
    const resolvedVariant = variant ?? resolveFormFieldVariant(state, { error: "error" });

    return (
      <RadioGroupPrimitive.Item
        ref={ref}
        className={cn(radioVariants({ radius, variant: resolvedVariant }), className)}
        {...props}
      >
        <span>
          <RadioGroupPrimitive.Indicator className="size-2.5 rounded-[inherit] animate-ui-pop-in bg-primary" />
        </span>
      </RadioGroupPrimitive.Item>
    );
  },
);

RadioItem.displayName = "RadioItem";
