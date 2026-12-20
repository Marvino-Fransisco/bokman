import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const breadcrumbItemVariants = cva(
  "transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring",
  {
    variants: {
      radius: radiusOptions,
      current: {
        true: "font-medium text-foreground",
        false: "text-muted-foreground hover:text-foreground active:text-foreground/70",
      },
    },
    defaultVariants: {
      radius: "default",
      current: false,
    },
  },
);
