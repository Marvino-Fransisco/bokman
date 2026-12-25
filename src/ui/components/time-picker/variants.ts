import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const timeOptionVariants = cva(
  [
    "ui-press ui-target grid h-8 w-12 shrink-0 cursor-pointer place-items-center text-sm tabular-nums outline-none",
    "focus-visible:ring-1 focus-visible:ring-primary",
    "disabled:pointer-events-none disabled:opacity-40",
  ],
  {
    variants: {
      radius: radiusOptions,
      selected: {
        true: "bg-primary font-semibold text-background",
        false: "text-primary hover:bg-light",
      },
    },
    defaultVariants: { radius: "default", selected: false },
  },
);
