import { cva } from "class-variance-authority";
import { controlHeight } from "../../common/control/variants";
import { radiusOptions } from "../../common/radius/variants";

export const selectVariants = cva(
  [
    "ui-target flex w-full min-w-0 items-center justify-between gap-2",
    "border bg-base text-start text-sm",
    "group cursor-pointer transition-colors outline-none focus-visible:ring-1",
    "data-[placeholder]:text-muted",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: [
          "border-border enabled:hover:border-primary/40 data-[state=open]:border-primary",
          "focus-visible:border-primary focus-visible:ring-primary",
        ],
        error: ["border-error", "focus-visible:ring-error"],
      },
      size: {
        sm: [controlHeight.sm, "px-2.5 text-xs"],
        md: [controlHeight.md, "px-3"],
        lg: [controlHeight.lg, "px-3.5"],
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
      size: "md",
    },
  },
);

export const selectOptionVariants = cva(
  [
    "ui-target flex cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-sm outline-none select-none",
    "transition-colors duration-100",
    "data-[active=true]:bg-light data-[active=true]:text-primary",
    "aria-selected:font-medium",
    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
  ],
  {
    variants: { radius: radiusOptions },
    defaultVariants: { radius: "default" },
  },
);
