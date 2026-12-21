import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const inputVariants = cva(
  [
    "ui-target flex w-full",
    "border",
    "bg-base",
    "text-sm",
    "outline-none",
    "transition-colors",
    "placeholder:text-muted",
    "focus-visible:ring-1",
    "focus-visible:ring-primary",
    "disabled:cursor-not-allowed",
    "disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: ["border-border enabled:hover:border-primary/40", "focus-visible:border-primary"],
        error: ["border-error", "focus-visible:border-error", "focus-visible:ring-error"],
        success: ["border-success", "focus-visible:border-success", "focus-visible:ring-success"],
      },
      size: {
        sm: "h-8 px-2",
        md: "h-9 px-2",
        lg: "h-10 px-2",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
      size: "md",
    },
  },
);
