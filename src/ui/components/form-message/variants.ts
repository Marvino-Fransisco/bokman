import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const formMessageVariants = cva("text-sm", {
  variants: {
    radius: radiusOptions,
    variant: {
      error: "text-destructive",
      success: "text-success",
      warning: "text-warning",
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "error",
  },
});
