"use client";

import { Label as LabelPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { LabelProps } from "./type";
import { labelVariants } from "./variants";
import { cn } from "../../util";

export const Label = forwardRef<HTMLLabelElement, LabelProps>(({ className, radius, variant, ...props }, ref) => {
  return <LabelPrimitive.Root ref={ref} className={cn(labelVariants({ radius, variant }), className)} {...props} />;
});

Label.displayName = "Label";
