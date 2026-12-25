"use client";

import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { FormMessageProps } from "./type";
import { cn } from "../../util";
import { formMessageVariants } from "./variants";
import { useFormField } from "../form-field";

export const FormMessage = forwardRef<HTMLParagraphElement, FormMessageProps>(
  ({ loading, className, radius, variant, ...props }, ref) => {
    const formFieldContext = useFormField();
    const state = formFieldContext?.state;
    const resolvedVariant = variant ?? (state === "error" ? "error" : undefined);

    return (
      <p
        ref={ref}
        className={cn(
          resolveLoadingClass(loading),
          formMessageVariants({ radius, variant: resolvedVariant }),
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

FormMessage.displayName = "FormMessage";
