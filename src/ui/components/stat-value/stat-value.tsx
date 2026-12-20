import { forwardRef } from "react";
import { cn } from "../../util";

import type { StatValueProps } from "./type";

export const StatValue = forwardRef<HTMLDivElement, StatValueProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("text-2xl font-semibold tabular-nums", className)} {...props} />;
});
StatValue.displayName = "StatValue";
