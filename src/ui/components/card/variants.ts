import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const cardVariants = cva(["border", "bg-card text-card-foreground"], {
  variants: {
    radius: radiusOptions,
    variant: {
      default: "border-border",
      muted: "border-transparent bg-muted",
    },
    size: {
      sm: "p-3",
      md: "p-4",
      lg: "p-6",
    },
    interactive: {
      true: [
        "ui-press cursor-pointer outline-none",
        "hover:border-foreground/30 active:bg-accent",
        "focus-visible:ring-1 focus-visible:ring-ring",
      ],
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "default",
    size: "md",
  },
});
