import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const spinnerVariants = cva("animate-spin", {
  variants: {
    radius: radiusOptions,
    size: {
      sm: "size-3.5",
      md: "size-4",
      lg: "size-6",
    },
  },
  defaultVariants: {
    radius: "default",
    size: "md",
  },
});
