"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { RadioGroupProps } from "./type";

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(({ loading, className, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Root
      ref={ref}
      className={cn(resolveLoadingClass(loading), "grid gap-2", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});

RadioGroup.displayName = "RadioGroup";
