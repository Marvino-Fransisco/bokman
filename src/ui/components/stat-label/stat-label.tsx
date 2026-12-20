import { forwardRef } from "react";
import { cn } from "../../util";

import type { StatLabelProps } from "./type";

export const StatLabel = forwardRef<HTMLDivElement, StatLabelProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("text-sm text-muted", className)} {...props} />;
});
StatLabel.displayName = "StatLabel";
