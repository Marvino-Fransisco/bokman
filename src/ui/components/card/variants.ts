import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const cardVariants = cva(["border", "bg-base text-primary"], {
  variants: {
    radius: radiusOptions,
    variant: {
      default: "border-border",
      muted: "border-transparent bg-light",
    },
    size: {
      sm: "p-3",
      md: "p-4",
      lg: "p-6",
    },
    interactive: {
      true: [
        "ui-press cursor-pointer outline-none",
        "hover:border-primary/30 active:bg-light",
        "focus-visible:ring-1 focus-visible:ring-primary",
      ],
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "default",
    size: "md",
  },
});
