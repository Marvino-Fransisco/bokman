import { forwardRef } from "react";
import { cn } from "../../util";

import type { KbdProps } from "./type";

export const Kbd = forwardRef<HTMLElement, KbdProps>(({ className, ...props }, ref) => {
  return (
    <kbd
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-sm border border-border bg-light px-1.5 py-0.5 font-mono text-xs text-primary",
        className,
      )}
      {...props}
    />
  );
});
Kbd.displayName = "Kbd";
