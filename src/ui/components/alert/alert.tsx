import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Icon } from "../icon";
import { ICONS } from "./constants";
import type { AlertProps } from "./type";
import { alertVariants } from "./variants";

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ loading, className, radius, variant = "neutral", children, ...props }, ref) => {
    const icon = ICONS[variant];

    return (
      <div
        ref={ref}
        role={variant === "destructive" ? "alert" : "status"}
        className={cn(resolveLoadingClass(loading), alertVariants({ radius, variant }), className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <Icon name={icon} size={16} aria-hidden className="mt-0.5 shrink-0" />
        <div className="flex min-w-0 flex-col gap-1">{children}</div>
      </div>
    );
  },
);

Alert.displayName = "Alert";
