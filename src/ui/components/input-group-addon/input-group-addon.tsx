import { forwardRef } from "react";
import { cn } from "../../util";

import type { InputGroupAddonProps } from "./type";

export const InputGroupAddon = forwardRef<HTMLSpanElement, InputGroupAddonProps>(({ className, ...props }, ref) => {
  return <span ref={ref} className={cn("inline-flex shrink-0 items-center gap-1 text-muted", className)} {...props} />;
});
InputGroupAddon.displayName = "InputGroupAddon";
