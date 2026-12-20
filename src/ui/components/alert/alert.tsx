import { forwardRef } from "react";
import { cn } from "../../util";
import { ICONS } from "./constants";
import type { AlertProps } from "./type";
import { alertVariants } from "./variants";

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, radius, variant = "neutral", children, ...props }, ref) => {
    const Icon = ICONS[variant];

    return (
      <div
        ref={ref}
        role={variant === "destructive" ? "alert" : "status"}
        className={cn(alertVariants({ radius, variant }), className)}
        {...props}
      >
        <Icon size={16} aria-hidden className="mt-0.5 shrink-0" />
        <div className="flex min-w-0 flex-col gap-1">{children}</div>
      </div>
    );
  },
);

Alert.displayName = "Alert";
