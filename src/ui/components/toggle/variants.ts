import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const toggleVariants = cva(
  [
    "ui-press inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium whitespace-nowrap",
    "text-muted-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent/70",
    "data-[state=on]:bg-accent data-[state=on]:text-accent-foreground",
    "outline-none focus-visible:ring-1 focus-visible:ring-ring",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        ghost: "bg-transparent",
        outline: "border border-input bg-background data-[state=on]:border-ring",
      },
      size: {
        sm: "h-6 min-w-6 px-2",
        md: "h-7 min-w-7 px-2.5",
        lg: "h-8 min-w-8 px-3",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "ghost",
      size: "md",
    },
  },
);
