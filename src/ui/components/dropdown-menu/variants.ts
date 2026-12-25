import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const dropdownMenuItemVariants = cva(
  [
    "flex ui-target cursor-pointer items-center gap-2 px-2 py-1.5 text-sm transition-colors duration-100 outline-none select-none",
    "data-[highlighted]:bg-light data-[highlighted]:active:bg-light/70",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: "data-[highlighted]:text-primary",
        destructive: "text-error",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
