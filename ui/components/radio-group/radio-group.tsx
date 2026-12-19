"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "../../util";
import { RadioGroupProps } from "./type";

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(({ className, ...props }, ref) => {
  return <RadioGroupPrimitive.Root ref={ref} className={cn("grid gap-2", className)} {...props} />;
});

RadioGroup.displayName = "RadioGroup";
