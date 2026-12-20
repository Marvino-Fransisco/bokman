import { LoaderCircle } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "../../util";
import type { SpinnerProps } from "./type";
import { spinnerVariants } from "./variants";

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, radius, label = "Loading", size, ...props }, ref) => {
    return (
      <span ref={ref} role="status" className={cn("inline-flex", className)} {...props}>
        <LoaderCircle aria-hidden className={spinnerVariants({ radius, size })} />
        <span className="sr-only">{label}</span>
      </span>
    );
  },
);

Spinner.displayName = "Spinner";
