import { forwardRef } from "react";
import { cn } from "../../util";
import type { CardProps } from "./type";
import { cardVariants } from "./variants";

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, radius, variant, elevation, size, interactive, ...props }, ref) => {
    const classes = cardVariants({ radius, variant, elevation, size, interactive });

    return <div ref={ref} className={cn(classes, className)} {...props} />;
  },
);

Card.displayName = "Card";
