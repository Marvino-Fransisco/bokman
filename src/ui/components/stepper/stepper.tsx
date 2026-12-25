import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { StepperProps } from "./type";

export const Stepper = forwardRef<HTMLOListElement, StepperProps>(
  ({ loading, steps, current, className, ...props }, ref) => {
    return (
      <ol
        ref={ref}
        className={cn(resolveLoadingClass(loading), "flex flex-wrap items-center gap-3 text-sm", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={current === index ? "step" : undefined}
            className={cn("flex items-center gap-1", current === index ? "font-semibold underline" : "text-muted")}
          >
            <span>{index < current ? "✓" : index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    );
  },
);
Stepper.displayName = "Stepper";
