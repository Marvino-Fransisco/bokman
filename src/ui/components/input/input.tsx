"use client";

import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { InputProps } from "./type";
import { cn } from "../../util";
import { inputVariants } from "./variants";
import { resolveFormFieldVariant, useFormField } from "../form-field";

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ loading, className, radius, variant, size, ...props }, ref) => {
    const formFieldContext = useFormField();
    const state = formFieldContext?.state;

    const resolvedVariant =
      variant ??
      resolveFormFieldVariant(state, {
        error: "error",
        success: "success",
      });

    return (
      <input
        ref={ref}
        aria-invalid={state === "error"}
        className={cn(
          resolveLoadingClass(loading),
          inputVariants({ radius, variant: resolvedVariant, size }),
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
