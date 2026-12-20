import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center overflow-hidden bg-accent font-medium text-accent-foreground select-none",
  {
    variants: {
      radius: radiusOptions,
      size: {
        sm: "size-6 text-xs",
        md: "size-8 text-sm",
        lg: "size-12 text-base",
      },
    },
    defaultVariants: {
      radius: "default",
      size: "md",
    },
  },
);
