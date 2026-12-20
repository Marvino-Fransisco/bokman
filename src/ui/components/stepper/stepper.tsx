import { forwardRef } from "react";
import { cn } from "../../util";

import type { StepperProps } from "./type";

export const Stepper = forwardRef<HTMLOListElement, StepperProps>(({ steps, current, className, ...props }, ref) => {
  return (
    <ol ref={ref} className={cn("flex flex-wrap items-center gap-3 text-sm", className)} {...props}>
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
});
Stepper.displayName = "Stepper";
