import { cva } from "class-variance-authority";

export const indicatorVariants = cva(
  [
    "relative isolate",
    "before:pointer-events-none before:absolute before:top-0 before:left-0 before:-z-10",
    "before:h-(--indicator-h) before:w-(--indicator-w) before:translate-x-(--indicator-x) before:translate-y-(--indicator-y)",
    "before:rounded-(--indicator-r) before:bg-light before:opacity-0 data-indicator:before:opacity-100",
    "before:transition-none before:duration-200 before:ease-out",
  ],
  {
    variants: {
      resize: {
        true: "data-[indicator=ready]:before:transition-[translate,width,height] motion-reduce:data-[indicator=ready]:before:transition-none",
        false: "data-[indicator=ready]:before:transition-[translate] motion-reduce:data-[indicator=ready]:before:transition-none",
      },
    },
    defaultVariants: { resize: true },
  },
);
