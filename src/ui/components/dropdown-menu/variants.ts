import { cva } from "class-variance-authority";

export const dropdownMenuItemVariants = cva(
  [
    "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none",
    "data-[highlighted]:bg-accent data-[highlighted]:active:bg-accent/70",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  ],
  {
    variants: {
      variant: {
        default: "data-[highlighted]:text-accent-foreground",
        destructive: "text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
