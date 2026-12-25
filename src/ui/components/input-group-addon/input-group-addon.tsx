import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { InputGroupAddonProps } from "./type";

export const InputGroupAddon = forwardRef<HTMLSpanElement, InputGroupAddonProps>(
  ({ loading, className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(resolveLoadingClass(loading), "inline-flex shrink-0 items-center gap-1 text-muted", className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);
InputGroupAddon.displayName = "InputGroupAddon";
