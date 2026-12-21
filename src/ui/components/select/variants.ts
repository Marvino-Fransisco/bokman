import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const selectVariants = cva(
  [
    "ui-target flex w-full items-center justify-between gap-2",
    "border bg-base px-2 text-sm font-medium",
    "group cursor-pointer transition-colors outline-none focus-visible:ring-1",
    "data-[placeholder]:text-muted",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: [
          "border-border enabled:hover:border-primary/40 enabled:active:bg-light",
          "focus-visible:border-primary focus-visible:ring-primary",
        ],
        error: ["border-error", "focus-visible:ring-error"],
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
