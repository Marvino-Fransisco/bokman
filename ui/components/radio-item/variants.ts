import { cva } from "class-variance-authority";

export const radioVariants = cva(
  [
    "grid size-4.5 shrink-0 place-content-center",
    "rounded-full border bg-transparent",
    "ui-press cursor-pointer data-[state=unchecked]:hover:bg-accent",
    "focus-visible:outline-none focus-visible:ring-1",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        default: ["border-primary", "focus-visible:ring-ring"],
        error: ["border-destructive", "focus-visible:ring-destructive"],
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
