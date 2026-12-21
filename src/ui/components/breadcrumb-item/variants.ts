import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const breadcrumbItemVariants = cva(
  "transition-colors outline-none focus-visible:ring-1 focus-visible:ring-primary",
  {
    variants: {
      radius: radiusOptions,
      current: {
        true: "font-medium text-primary",
        false: "ui-target inline-flex items-center justify-center text-muted hover:text-primary active:text-primary/70",
      },
    },
    defaultVariants: {
      radius: "default",
      current: false,
    },
  },
);
