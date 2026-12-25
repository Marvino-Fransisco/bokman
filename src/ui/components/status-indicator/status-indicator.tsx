import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { DOTS } from "./constants";
import type { StatusIndicatorProps } from "./type";

export const StatusIndicator = forwardRef<HTMLSpanElement, StatusIndicatorProps>(
  ({ loading, tone = "default", busy = false, children, className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        role="status"
        aria-busy={busy || undefined}
        className={cn(resolveLoadingClass(loading), "inline-flex items-center gap-1.5 text-sm text-primary", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <span
          aria-hidden
          className={cn(
            "size-2 shrink-0 rounded-full",
            busy ? "animate-pulse border border-primary motion-reduce:animate-none" : DOTS[tone],
          )}
        />
        {children}
      </span>
    );
  },
);
StatusIndicator.displayName = "StatusIndicator";
