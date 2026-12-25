"use client";

import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { FormFieldProps } from "./type";
import { cn } from "../../util";
import { formFieldVariants } from "./variants";
import { FormFieldContext } from "./context";

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  ({ loading, children, className, radius, state, layout, ...props }, ref) => {
    return (
      <FormFieldContext.Provider value={{ state }}>
        <div
          ref={ref}
          className={cn(resolveLoadingClass(loading), formFieldVariants({ radius, layout }), className)}
          {...resolveLoading(loading)}
          {...props}
        >
          {children}
        </div>
      </FormFieldContext.Provider>
    );
  },
);

FormField.displayName = "FormField";
