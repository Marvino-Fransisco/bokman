import { cva } from "class-variance-authority";
import { controlHeight, controlSquare } from "../../common/control/variants";
import { radiusOptions } from "../../common/radius/variants";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2",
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
        sm: [controlHeight.sm, "px-3 text-xs"],
        md: [controlHeight.md, "px-3.5"],
        lg: [controlHeight.lg, "px-4"],
        xl: "h-11 px-5 text-base",
        icon: [controlSquare.md, "px-0"],
        "icon-sm": [controlSquare.sm, "px-0"],
        "icon-lg": [controlSquare.lg, "px-0"],
      },
    },
    compoundVariants: [{ variant: "link", class: "h-auto px-0" }],
    defaultVariants: {
      radius: "default",
      variant: "solid",
      size: "md",
    },
  },
);
