import { forwardRef } from "react";
import { cn } from "../../util";
import type { AlertDescriptionProps } from "./type";

export const AlertDescription = forwardRef<HTMLDivElement, AlertDescriptionProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("text-muted-foreground", className)} {...props} />;
});

AlertDescription.displayName = "AlertDescription";
