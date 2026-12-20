import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const inputVariants = cva(
  [
    "flex w-full",
    "border",
    "bg-background",
    "text-sm",
    "outline-none",
    "transition-colors",
    "placeholder:text-muted-foreground",
    "focus-visible:ring-1",
    "focus-visible:ring-ring",
    "disabled:cursor-not-allowed",
    "disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: ["border-input enabled:hover:border-foreground/40", "focus-visible:border-ring"],
        error: ["border-destructive", "focus-visible:border-destructive", "focus-visible:ring-destructive"],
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
