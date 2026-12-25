"use client";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { useNow } from "./hook";
import { relativeLabel } from "./resolver";
import type { RelativeTimeProps } from "./type";

export const RelativeTime = forwardRef<HTMLTimeElement, RelativeTimeProps>(
  ({ loading, date, now, locale, live = true, className, ...props }, ref) => {
    const moment = new Date(date).getTime();
    const clock = useNow(now === undefined ? undefined : new Date(now).getTime(), live);
    const valid = Number.isFinite(moment);

    return (
      <time
        ref={(element) => {
          const stop = clock.ref(element);

          if (typeof ref === "function") {
            ref(element);
          } else if (ref) {
            ref.current = element;
          }

          return stop;
        }}
        dateTime={valid ? new Date(moment).toISOString() : undefined}
        title={valid ? new Date(moment).toISOString() : undefined}
        suppressHydrationWarning
        className={cn(resolveLoadingClass(loading), className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {relativeLabel(moment, clock.now, locale)}
      </time>
    );
  },
);
RelativeTime.displayName = "RelativeTime";
