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
    interactive: {
      true: [
        "ui-press cursor-pointer outline-none",
        "hover:border-foreground/30 active:bg-accent",
        "focus-visible:ring-1 focus-visible:ring-ring",
      ],
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});
