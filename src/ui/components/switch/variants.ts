import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const switchVariants = cva(
  [
    "group inline-flex h-5 w-9 shrink-0 cursor-pointer items-center border-2 border-transparent",
    "bg-muted-foreground/60 transition-colors enabled:hover:bg-muted-foreground/80",
    "data-[state=checked]:bg-primary enabled:data-[state=checked]:hover:bg-primary/90",
    "outline-none focus-visible:ring-1 focus-visible:ring-offset-1 focus-visible:ring-offset-background",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: "focus-visible:ring-ring",
        error: "ring-1 ring-destructive",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
