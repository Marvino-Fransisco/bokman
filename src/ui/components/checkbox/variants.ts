import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const checkboxVariants = cva(
  [
    "group grid size-4.5 shrink-0 place-content-center",
    "border bg-transparent",
    "ui-press cursor-pointer data-[state=unchecked]:hover:bg-light",
    "data-[state=checked]:bg-primary data-[state=checked]:text-background",
    "data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-background",
    "focus-visible:outline-none focus-visible:ring-1",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: ["border-primary", "focus-visible:ring-primary"],
        error: ["border-error", "focus-visible:ring-error"],
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
