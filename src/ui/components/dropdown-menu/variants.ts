import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const dropdownMenuItemVariants = cva(
  [
    "flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm outline-none select-none",
    "data-[highlighted]:bg-accent data-[highlighted]:active:bg-accent/70",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        default: "data-[highlighted]:text-accent-foreground",
        destructive: "text-destructive",
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "default",
    },
  },
);
