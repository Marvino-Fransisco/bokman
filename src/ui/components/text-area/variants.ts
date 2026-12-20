import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const textAreaVariants = cva(
  [
    "w-full",
    "min-h-24",
    "resize-y",
    "border",
    "bg-background",
    "px-3",
    "py-2",
    "text-sm",
    "font-normal",
    "leading-5",
    "outline-none",
    "transition-colors",
    "placeholder:text-muted-foreground",
    "focus:ring-1",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: ["border-input enabled:hover:border-foreground/40", "focus:border-ring", "focus:ring-ring/20"],
        error: ["border-destructive", "focus:border-destructive", "focus:ring-destructive/20"],
      },
    },

    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
