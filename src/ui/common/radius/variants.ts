import { cva } from "class-variance-authority";

export const radiusOptions = {
  default: "rounded-[var(--ui-radius,0px)]",
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};

export const radiusVariants = cva("", {
  variants: { radius: radiusOptions },
  defaultVariants: { radius: "default" },
});
