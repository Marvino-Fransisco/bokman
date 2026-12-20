import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center",
    "whitespace-nowrap",
    "text-sm font-medium",
    "ui-press",
    "outline-none",
    "focus-visible:ring-1",
    "focus-visible:ring-ring",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "cursor-pointer",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        solid: ["bg-primary", "text-primary-foreground", "hover:bg-primary/90 active:bg-primary/80"],
        outline: [
          "border border-input",
          "bg-background",
          "text-foreground",
          "hover:bg-accent active:bg-accent/70",
          "hover:text-accent-foreground",
        ],
        ghost: ["bg-transparent", "hover:bg-accent active:bg-accent/70", "hover:text-accent-foreground"],
        destructive: [
          "bg-destructive",
          "text-destructive-foreground",
          "hover:bg-destructive/90 active:bg-destructive/80",
        ],
      },
      size: {
        sm: "h-6 px-3.5",
        md: "h-7 px-3.5",
        lg: "h-8 px-3.5",
        xl: "h-9 px-3.5",
        icon: "size-7",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "solid",
      size: "md",
    },
  },
);
