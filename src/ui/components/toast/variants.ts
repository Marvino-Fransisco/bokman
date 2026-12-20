import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";
import { toneOptions } from "../../common/tone/variants";

export const toastVariants = cva(
  [
    "pointer-events-auto flex w-full cursor-grab touch-pan-y items-center gap-3 select-none active:cursor-grabbing",
    "border bg-base p-3 text-sm text-primary shadow-lg outline-none",
    "focus-visible:ring-1 focus-visible:ring-primary",
    "animate-ui-slide-in [--ui-slide-x:100%] data-[state=closed]:animate-ui-fade-out",
    "data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)",
    "data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-[translate]",
    "data-[state=closed]:data-[swipe=end]:animate-ui-swipe-out",
  ],
  {
    variants: {
      radius: radiusOptions,
      variant: {
        neutral: "border-border",
        success: toneOptions.success,
        warning: toneOptions.warning,
        destructive: toneOptions.error,
      },
    },
    defaultVariants: {
      radius: "default",
      variant: "neutral",
    },
  },
);
