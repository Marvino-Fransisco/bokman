import { cva } from "class-variance-authority";

export const alertVariants = cva("flex w-full gap-3 rounded-lg border bg-card p-4 text-sm text-card-foreground", {
  variants: {
    variant: {
      neutral: "border-border [&>svg]:text-muted-foreground",
      success: "border-success [&>svg]:text-success",
      warning: "border-warning [&>svg]:text-warning",
      destructive: "border-destructive [&>svg]:text-destructive",
    },
  },
  defaultVariants: {
    variant: "neutral",
  },
});
