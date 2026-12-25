"use client";

import { Label as LabelPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { LabelProps } from "./type";
import { labelVariants } from "./variants";
import { cn } from "../../util";

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ loading, className, radius, variant, ...props }, ref) => {
    return (
      <LabelPrimitive.Root
        ref={ref}
        className={cn(resolveLoadingClass(loading), labelVariants({ radius, variant }), className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

Label.displayName = "Label";
