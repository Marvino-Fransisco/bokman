import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const nativeSelectVariants = cva(["relative", "w-full", "border", "bg-background", "transition-colors"], {
  variants: {
    radius: radiusOptions,
    variant: {
      default: [
        "border-input has-[:enabled:hover]:border-foreground/40",
        "has-[:focus-visible]:border-ring",
        "has-[:focus-visible]:ring-1",
        "has-[:focus-visible]:ring-ring",
      ],
      error: [
        "border-destructive",
        "has-[:focus-visible]:border-destructive",
        "has-[:focus-visible]:ring-1",
        "has-[:focus-visible]:ring-destructive",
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
});
