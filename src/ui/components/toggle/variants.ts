import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const toggleVariants = cva(
  [
    "ui-target ui-press inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium whitespace-nowrap",
    "text-muted hover:bg-light hover:text-primary active:bg-light/70",
    "data-[state=on]:bg-light data-[state=on]:text-primary",
    "outline-none focus-visible:ring-1 focus-visible:ring-primary",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        ghost: "bg-transparent",
        outline: "border border-border bg-base data-[state=on]:border-primary",
      },
      size: {
        sm: "h-6 lg:min-w-6 px-2",
        md: "h-7 lg:min-w-7 px-2.5",
        lg: "h-8 lg:min-w-8 px-3",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "ghost",
      size: "md",
    },
  },
);
