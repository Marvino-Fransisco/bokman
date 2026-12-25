import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { DialogFooterProps } from "./type";

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(({ loading, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(resolveLoadingClass(loading), "flex flex-wrap justify-end gap-2", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});

DialogFooter.displayName = "DialogFooter";
