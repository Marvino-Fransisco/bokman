import { forwardRef } from "react";
import { cn } from "../../util";
import { toneOptions } from "../../common/tone/variants";
import type { BannerProps } from "./type";

export const Banner = forwardRef<HTMLDivElement, BannerProps>(
  ({ children, tone = "default", action, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role={tone === "error" ? "alert" : "status"}
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border p-3 text-sm",
          toneOptions[tone],
          className,
        )}
        {...props}
      >
        <div>{children}</div>
        {action}
      </div>
    );
  },
);
Banner.displayName = "Banner";
