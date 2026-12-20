"use client";

import { forwardRef } from "react";
import { FormMessageProps } from "./type";
import { cn } from "../../util";
import { formMessageVariants } from "./variants";
import { useFormField } from "../form-field";

export const FormMessage = forwardRef<HTMLParagraphElement, FormMessageProps>(
  ({ className, radius, variant, ...props }, ref) => {
    const formFieldContext = useFormField();
    const state = formFieldContext?.state;
    const resolvedVariant = variant ?? (state === "error" ? "error" : undefined);

    return (
      <p ref={ref} className={cn(formMessageVariants({ radius, variant: resolvedVariant }), className)} {...props} />
    );
  },
);

FormMessage.displayName = "FormMessage";
