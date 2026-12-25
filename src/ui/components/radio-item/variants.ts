import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const radioVariants = cva(
  [
    "ui-target grid shrink-0 place-content-center *:grid *:size-4.5 *:place-content-center *:rounded-[inherit]",
    "*:border *:bg-transparent *:transition-colors *:duration-150",
    "ui-press cursor-pointer data-[state=unchecked]:hover:*:bg-light",
    "focus-visible:outline-none focus-visible:ring-1",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: ["*:border-primary", "focus-visible:ring-primary"],
        error: ["*:border-error", "focus-visible:ring-error"],
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
