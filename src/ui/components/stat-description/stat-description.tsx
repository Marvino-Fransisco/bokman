import { forwardRef } from "react";
import { cn } from "../../util";

import type { StatDescriptionProps } from "./type";

export const StatDescription = forwardRef<HTMLDivElement, StatDescriptionProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("text-xs text-muted", className)} {...props} />;
});
StatDescription.displayName = "StatDescription";
