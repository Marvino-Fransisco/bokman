"use client";

import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { TextAreaProps } from "./type";
import { textAreaVariants } from "./variants";
import { cn } from "../../util";
import { resolveFormFieldVariant, useFormField } from "../form-field";

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ loading, className, radius, variant, ...props }, ref) => {
    const formFieldContext = useFormField();
    const state = formFieldContext?.state;

    const resolvedVariant =
      variant ??
      resolveFormFieldVariant(state, {
        error: "error",
      });

    return (
      <textarea
        ref={ref}
        aria-invalid={state === "error"}
        className={cn(resolveLoadingClass(loading), textAreaVariants({ radius, variant: resolvedVariant }), className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

TextArea.displayName = "TextArea";
