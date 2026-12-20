import { cva } from "class-variance-authority";

export const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5",
    "rounded-full border border-border",
    "px-2 py-0.5",
    "text-xs font-medium text-foreground",
    "before:size-2 before:shrink-0 before:rounded-full",
  ],
  {
    variants: {
      variant: {
        neutral: "before:bg-muted-foreground",
        success: "before:bg-success",
        warning: "before:bg-warning",
        destructive: "before:bg-destructive",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);
