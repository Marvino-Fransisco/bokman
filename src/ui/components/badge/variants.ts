import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5",
    "border border-border",
    "px-2 py-0.5",
    "text-xs font-medium text-foreground",
    "before:size-2 before:shrink-0",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        neutral: "before:bg-muted-foreground",
        success: "before:bg-success",
        warning: "before:bg-warning",
        destructive: "before:bg-destructive",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "neutral",
    },
  },
);
