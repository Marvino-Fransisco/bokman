import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import type { CardProps } from "./type";
import { cardVariants } from "./variants";

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ loading, className, radius, variant, elevation, size, interactive, ...props }, ref) => {
    const classes = cardVariants({ radius, variant, elevation, size, interactive });

    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), classes, className)}
        {...resolveLoading(loading)}
        {...props}
      />
    );
  },
);

Card.displayName = "Card";
