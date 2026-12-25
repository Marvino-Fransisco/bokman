import { cva } from "class-variance-authority";
import { controlHeight } from "../../common/control/variants";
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
        sm: [controlHeight.sm, "px-2.5 text-xs"],
        md: [controlHeight.md, "px-3"],
        lg: [controlHeight.lg, "px-3.5"],
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
      size: "md",
    },
  },
);
