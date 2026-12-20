import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const selectVariants = cva(
  [
    "flex w-full items-center justify-between gap-2",
    "border bg-background px-2 text-sm font-medium",
    "group cursor-pointer transition-colors outline-none focus-visible:ring-1",
    "data-[placeholder]:text-muted-foreground",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: [
          "border-input enabled:hover:border-foreground/40 enabled:active:bg-accent",
          "focus-visible:border-ring focus-visible:ring-ring",
        ],
        error: ["border-destructive", "focus-visible:ring-destructive"],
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
