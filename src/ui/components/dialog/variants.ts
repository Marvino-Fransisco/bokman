import { cva } from "class-variance-authority";

export const dialogVariants = cva(
  [
    "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
    "flex max-h-[85vh] w-[calc(100%-2rem)] flex-col gap-4 overflow-y-auto",
    "rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg",
    "animate-ui-pop-in outline-none data-[state=closed]:animate-ui-pop-out",
  ],
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-lg",
        lg: "max-w-3xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);
