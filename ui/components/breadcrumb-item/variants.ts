import { cva } from "class-variance-authority";

export const breadcrumbItemVariants = cva(
  "rounded-sm transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring",
  {
    variants: {
      current: {
        true: "font-medium text-foreground",
        false: "text-muted-foreground hover:text-foreground active:text-foreground/70",
      },
    },
    defaultVariants: {
      current: false,
    },
  },
);
