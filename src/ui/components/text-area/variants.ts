import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const textAreaVariants = cva(
  [
    "w-full",
    "min-h-24",
    "resize-y",
    "border",
    "bg-base",
    "px-3",
    "py-2",
    "text-sm",
    "font-normal",
    "leading-5",
    "outline-none",
    "transition-colors",
    "placeholder:text-muted",
    "focus:ring-1",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: ["border-border enabled:hover:border-primary/40", "focus:border-primary", "focus:ring-primary/20"],
        error: ["border-error", "focus:border-error", "focus:ring-error/20"],
      },
    },

    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
