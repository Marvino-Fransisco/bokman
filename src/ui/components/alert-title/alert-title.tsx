import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { AlertTitleProps } from "./type";

export const AlertTitle = forwardRef<HTMLParagraphElement, AlertTitleProps>(({ loading, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn(resolveLoadingClass(loading), "leading-5 font-medium", className)}
      {...resolveLoading(loading)}
      {...props}
    />
  );
});

AlertTitle.displayName = "AlertTitle";
