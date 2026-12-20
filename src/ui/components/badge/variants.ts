import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5",
    "border border-border",
    "px-2 py-0.5",
    "text-xs font-medium text-primary",
    "before:size-2 before:shrink-0",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        neutral: "before:bg-muted",
        success: "before:bg-(--text-success)",
        warning: "before:bg-(--text-warning)",
        destructive: "before:bg-(--text-error)",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "neutral",
    },
  },
);
