import { cva } from "class-variance-authority";
import { controlHeight } from "../../common/control/variants";
import { radiusOptions } from "../../common/radius/variants";

export const segmentedInputVariants = cva(
  [
    "ui-target inline-flex w-full min-w-0 items-center gap-0.5 border bg-base text-sm tabular-nums transition-colors",
    "focus-within:ring-1",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: "border-border hover:border-primary/40 focus-within:border-primary focus-within:ring-primary",
        error: "border-error focus-within:ring-error",
        success: "border-success focus-within:ring-success",
      },
      size: {
        sm: [controlHeight.sm, "px-2 text-xs"],
        md: [controlHeight.md, "px-2.5"],
        lg: [controlHeight.lg, "px-3"],
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
      size: "md",
    },
  },
);
