import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center",
    "whitespace-nowrap",
    "text-sm font-medium",
    "ui-press ui-target",
    "outline-none",
    "focus-visible:ring-1",
    "focus-visible:ring-primary",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "cursor-pointer",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        solid: ["bg-primary", "text-background", "hover:bg-primary/90 active:bg-primary/80"],
        outline: [
          "border border-border",
          "bg-base",
          "text-primary",
          "hover:bg-light active:bg-light/70",
          "hover:text-primary",
        ],
        ghost: ["bg-transparent", "hover:bg-light active:bg-light/70", "hover:text-primary"],
        link: ["bg-transparent", "text-primary", "underline underline-offset-4", "hover:text-primary/80"],
        destructive: ["bg-error", "text-error", "hover:bg-error/90 active:bg-error/80"],
      },
      size: {
        sm: "h-6 px-3.5",
        md: "h-7 px-3.5",
        lg: "h-8 px-3.5",
        xl: "h-9 px-3.5",
        icon: "size-7",
      },
    },
    compoundVariants: [{ variant: "link", class: "px-0" }],
    defaultVariants: {
      radius: "default",
      variant: "solid",
      size: "md",
    },
  },
);
