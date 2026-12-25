import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { toneText } from "../../common/tone/variants";
import type { StatChangeProps } from "./type";

export const StatChange = forwardRef<HTMLSpanElement, StatChangeProps>(
  ({ loading, direction, tone = "default", children, className, ...props }, ref) => {
    const symbol = { up: "↑", down: "↓", flat: "→" };

    return (
      <span
        ref={ref}
        className={cn(
          resolveLoadingClass(loading),
          "inline-flex items-center gap-1 text-sm tabular-nums",
          toneText[tone],
          className,
        )}
        {...resolveLoading(loading)}
        {...props}
      >
        <span aria-hidden>{symbol[direction]}</span>
        <span className="sr-only">{{ up: "Up", down: "Down", flat: "Unchanged" }[direction]}</span>
        {children}
      </span>
    );
  },
);
StatChange.displayName = "StatChange";
