import { forwardRef } from "react";
import { cn } from "../../util";
import type { DialogFooterProps } from "./type";

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("flex flex-wrap justify-end gap-2", className)} {...props} />;
});

DialogFooter.displayName = "DialogFooter";
