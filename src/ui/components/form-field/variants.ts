import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const formFieldVariants = cva(["flex"], {
  variants: {
    radius: radiusOptions,
    layout: {
      vertical: ["flex-col gap-2"],
      horizontal: ["flex-row gap-4 items-center"],
      noLabel: [],
    },
  },
  defaultVariants: {
    radius: "default",
    layout: "vertical",
  },
});
