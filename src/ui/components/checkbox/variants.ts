import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const checkboxVariants = cva(
  [
    "group grid size-4.5 shrink-0 place-content-center",
    "border bg-transparent",
    "ui-press cursor-pointer data-[state=unchecked]:hover:bg-accent",
    "data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
    "data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
    "focus-visible:outline-none focus-visible:ring-1",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: ["border-primary", "focus-visible:ring-ring"],
        error: ["border-destructive", "focus-visible:ring-destructive"],
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
