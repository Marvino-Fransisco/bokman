import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { AlertDescriptionProps } from "./type";

export const AlertDescription = forwardRef<HTMLDivElement, AlertDescriptionProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "text-muted", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

AlertDescription.displayName = "AlertDescription";
