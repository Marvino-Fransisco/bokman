import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const labelVariants = cva("text-sm font-medium leading-none", {
  variants: {
    radius: radiusOptions,
    variant: {
      default: "text-foreground",
      error: "text-destructive",
      muted: "text-muted-foreground",
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "default",
  },
});
