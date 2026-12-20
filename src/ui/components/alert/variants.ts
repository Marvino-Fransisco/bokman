import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";
import { toneOptions } from "../../common/tone/variants";

export const alertVariants = cva("flex w-full gap-3 border bg-base p-4 text-sm text-primary", {
  variants: {
    radius: radiusOptions,
    variant: {
      neutral: "border-border [&>svg]:text-muted",
      success: toneOptions.success,
      warning: toneOptions.warning,
      destructive: toneOptions.error,
    },
  },
  defaultVariants: {
    radius: "default",
    variant: "neutral",
  },
});
