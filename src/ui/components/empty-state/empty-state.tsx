import { forwardRef } from "react";
import { cn } from "../../util";

import type { EmptyStateProps } from "./type";

export const EmptyState = forwardRef<HTMLElement, EmptyStateProps>(
  ({ title, description, illustration, action, className, ...props }, ref) => {
    return (
      <section ref={ref} className={cn("flex flex-col items-center gap-2 p-6 text-center", className)} {...props}>
        {illustration}
        <h3 className="font-semibold">{title}</h3>
        {description && <div className="text-sm text-muted">{description}</div>}
        {action}
      </section>
    );
  },
);
EmptyState.displayName = "EmptyState";
