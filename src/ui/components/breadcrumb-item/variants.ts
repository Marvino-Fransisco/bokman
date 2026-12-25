import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const breadcrumbItemVariants = cva(
  "inline-flex items-center gap-1 transition-colors outline-none focus-visible:ring-1 focus-visible:ring-primary",
  {
    variants: {
      radius: radiusOptions,
      current: {
        true: "font-medium text-primary",
        false: "ui-target cursor-pointer justify-center text-muted hover:text-primary active:text-primary/70",
      },
    },
    defaultVariants: {
      radius: "default",
      current: false,
    },
  },
);

export const breadcrumbMenuItemVariants = cva(
  [
    "ui-target flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm transition-colors duration-100 outline-none select-none",
    "data-[highlighted]:bg-light data-[highlighted]:text-primary",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "aria-[current=page]:font-medium",
  ],
  {
    variants: { radius: radiusOptions },
    defaultVariants: { radius: "default" },
  },
);
