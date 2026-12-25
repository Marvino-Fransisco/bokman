import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const calendarDayVariants = cva(
  [
    "ui-target relative grid size-9 cursor-pointer place-items-center text-sm tabular-nums outline-none select-none",
    "transition-[background-color,color,scale] duration-150 active:scale-95 motion-reduce:transition-none",
    "focus-visible:z-10 focus-visible:ring-1 focus-visible:ring-primary",
    "disabled:pointer-events-none disabled:line-through disabled:opacity-40",
  ],
  {
    variants: {
      radius: radiusOptions,
      tone: {
        plain: "text-primary hover:bg-light",
        outside: "text-muted/60 hover:bg-light",
        between: "bg-light text-primary",
        selected: "bg-primary font-semibold text-background hover:bg-primary/90",
      },
      today: {
        true: "after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current",
        false: "",
      },
    },
    defaultVariants: { radius: "default", tone: "plain", today: false },
  },
);

export const calendarChoiceVariants = cva(
  [
    "ui-press ui-target h-10 cursor-pointer px-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-primary",
    "disabled:pointer-events-none disabled:opacity-40",
  ],
  {
    variants: {
      radius: radiusOptions,
      current: {
        true: "bg-primary font-semibold text-background",
        false: "text-primary hover:bg-light",
      },
    },
    defaultVariants: { radius: "default", current: false },
  },
);
