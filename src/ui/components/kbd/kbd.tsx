import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";

import type { KbdProps } from "./type";

export const Kbd = forwardRef<HTMLElement, KbdProps>(({ loading, className, ...props }, ref) => {
  return (
    <kbd
      ref={ref}
      className={cn(
        resolveLoadingClass(loading),
        "inline-flex items-center rounded-sm border border-border bg-light px-1.5 py-0.5 font-mono text-xs text-primary",
        className,
      )}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});
Kbd.displayName = "Kbd";
