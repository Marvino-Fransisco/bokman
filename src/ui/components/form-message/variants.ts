import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const formMessageVariants = cva("text-sm", {
  variants: {
    radius: radiusOptions,
    variant: {
      error: "text-error",
      success: "text-success",
      warning: "text-warning",
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "error",
  },
});
