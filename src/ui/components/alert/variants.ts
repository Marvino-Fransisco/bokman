import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const alertVariants = cva("flex w-full gap-3 border bg-card p-4 text-sm text-card-foreground", {
  variants: {
    radius: radiusOptions,
    variant: {
      neutral: "border-border [&>svg]:text-muted-foreground",
      success: "border-success [&>svg]:text-success",
      warning: "border-warning [&>svg]:text-warning",
      destructive: "border-destructive [&>svg]:text-destructive",
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "neutral",
  },
});
