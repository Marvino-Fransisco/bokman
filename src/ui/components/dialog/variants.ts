import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const dialogVariants = cva(
  [
    "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
    "flex max-h-[85vh] w-[calc(100%-2rem)] flex-col gap-4 overflow-y-auto",
    "border border-border bg-popover p-6 text-popover-foreground shadow-lg",
    "animate-ui-pop-in outline-none data-[state=closed]:animate-ui-pop-out",
  ],
  {
    variants: {
      radius: radiusOptions,
      size: {
        sm: "max-w-sm",
        md: "max-w-lg",
        lg: "max-w-3xl",
      },
    },
    defaultVariants: {
      radius: "default",
      size: "md",
    },
  },
);
