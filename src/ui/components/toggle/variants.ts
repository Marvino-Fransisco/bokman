import { cva } from "class-variance-authority";
import { controlHeight, controlMinWidth } from "../../common/control/variants";
import { radiusOptions } from "../../common/radius/variants";

export const toggleVariants = cva(
  [
    "ui-target ui-press inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium whitespace-nowrap",
    "text-muted hover:bg-light hover:text-primary active:bg-light/70",
    "data-[state=on]:bg-light data-[state=on]:text-primary",
    "outline-none focus-visible:ring-1 focus-visible:ring-primary",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        ghost: "bg-transparent",
        outline: "border border-border bg-base data-[state=on]:border-primary",
      },
      size: {
        sm: [controlHeight.sm, controlMinWidth.sm, "px-2 text-xs"],
        md: [controlHeight.md, controlMinWidth.md, "px-2.5"],
        lg: [controlHeight.lg, controlMinWidth.lg, "px-3"],
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "ghost",
      size: "md",
    },
  },
);
