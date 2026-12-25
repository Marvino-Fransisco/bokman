import { Icon } from "../icon";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { SpinnerProps } from "./type";
import { spinnerVariants } from "./variants";

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ loading, className, radius, label = "Loading", size, ...props }, ref) => {
    return (
      <span
        ref={ref}
        role="status"
        className={cn(resolveLoadingClass(loading), "inline-flex", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <Icon name="loader" aria-hidden className={spinnerVariants({ radius, size })} />
        <span className="sr-only">{label}</span>
      </span>
    );
  },
);

Spinner.displayName = "Spinner";
