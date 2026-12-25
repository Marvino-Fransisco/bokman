import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { toneOptions } from "../../common/tone/variants";
import type { BannerProps } from "./type";

export const Banner = forwardRef<HTMLDivElement, BannerProps>(
  ({ loading, children, tone = "default", action, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role={tone === "error" ? "alert" : "status"}
        className={cn(
          resolveLoadingClass(loading),
          "flex flex-wrap items-center justify-between gap-2 border p-3 text-sm",
          toneOptions[tone],
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        <div>{children}</div>
        {action}
      </div>
    );
  },
);
Banner.displayName = "Banner";
