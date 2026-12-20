import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const scrollbarVariants = cva(
  "flex animate-ui-fade-in touch-none p-0.5 select-none data-[state=hidden]:animate-ui-fade-out",
  {
    variants: {
      radius: radiusOptions,
      orientation: {
        vertical: "h-full w-2.5",
        horizontal: "h-2.5 flex-col",
      },
    },
    defaultVariants: {
      radius: "default",
      orientation: "vertical",
    },
  },
);
