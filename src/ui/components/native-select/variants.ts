import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const nativeSelectVariants = cva(
  ["min-h-[46px] lg:min-h-0 relative", "w-full", "border", "bg-base", "transition-colors"],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: [
          "border-border has-[:enabled:hover]:border-primary/40",
          "has-[:focus-visible]:border-primary",
          "has-[:focus-visible]:ring-1",
          "has-[:focus-visible]:ring-primary",
        ],
        error: [
          "border-error",
          "has-[:focus-visible]:border-error",
          "has-[:focus-visible]:ring-1",
          "has-[:focus-visible]:ring-error",
        ],
      },

      size: {
        sm: "h-7",
        md: "h-8",
        lg: "h-9",
      },
    },

    defaultVariants: {
      radius: "default",
      variant: "default",
      size: "md",
    },
  },
);
