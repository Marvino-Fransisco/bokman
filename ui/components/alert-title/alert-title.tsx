import { forwardRef } from "react";
import { cn } from "../../util";
import type { AlertTitleProps } from "./type";

export const AlertTitle = forwardRef<HTMLParagraphElement, AlertTitleProps>(({ className, ...props }, ref) => {
  return <p ref={ref} className={cn("leading-5 font-medium", className)} {...props} />;
});

AlertTitle.displayName = "AlertTitle";
