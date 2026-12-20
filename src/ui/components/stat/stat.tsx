import { forwardRef } from "react";
import { cn } from "../../util";

import type { StatProps } from "./type";

export const Stat = forwardRef<HTMLDivElement, StatProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("flex flex-col gap-1 text-primary", className)} {...props} />;
});
Stat.displayName = "Stat";
