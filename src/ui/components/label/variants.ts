import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const labelVariants = cva("text-sm font-medium leading-none", {
  variants: {
    radius: radiusOptions,
    variant: {
      default: "text-primary",
      error: "text-error",
      muted: "text-muted",
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "default",
  },
});
