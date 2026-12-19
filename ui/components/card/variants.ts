import { cva } from "class-variance-authority";

export const cardVariants = cva(["rounded-xl border", "bg-card text-card-foreground"], {
  variants: {
    variant: {
      default: "border-border",
      muted: "border-transparent bg-muted",
    },
    size: {
      sm: "p-3",
      md: "p-4",
      lg: "p-6",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});
