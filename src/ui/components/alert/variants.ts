import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const alertVariants = cva("flex w-full gap-3 border bg-base p-4 text-sm text-primary", {
  variants: {
    radius: radiusOptions,
    variant: {
      neutral: "border-border [&>svg]:text-muted",
      success: "border-success bg-success text-success",
      warning: "border-warning bg-warning text-warning",
      destructive: "border-error bg-error text-error",
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "neutral",
  },
});
