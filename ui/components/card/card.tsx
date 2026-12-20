import { forwardRef } from "react";
import { cn } from "../../util";
import type { CardProps } from "./type";
import { cardVariants } from "./variants";

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, size, interactive, ...props }, ref) => {
    return <div ref={ref} className={cn(cardVariants({ variant, size, interactive }), className)} {...props} />;
  },
);

Card.displayName = "Card";
