import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const sheetVariants = cva(
  [
    "fixed z-50 flex flex-col border-border bg-popover text-popover-foreground shadow-lg outline-none",
    "animate-ui-slide-in data-[state=closed]:animate-ui-slide-out",
    "[--sheet-drag:0px] data-[state=open]:not-data-dragging:transition-[translate]",
  ],
  {
    variants: {
      radius: radiusOptions,
      side: {
        left: [
          "inset-y-0 left-0 w-[calc(100%-3rem)] max-w-sm border-r [--ui-slide-x:-100%]",
          "data-[state=closed]:translate-x-(--sheet-drag) data-dragging:translate-x-(--sheet-drag)",
        ],
        right: [
          "inset-y-0 right-0 w-[calc(100%-3rem)] max-w-sm border-l [--ui-slide-x:100%]",
          "data-[state=closed]:translate-x-(--sheet-drag) data-dragging:translate-x-(--sheet-drag)",
        ],
        top: [
          "inset-x-0 top-0 max-h-[85vh] border-b [--ui-slide-y:-100%]",
          "data-[state=closed]:translate-y-(--sheet-drag) data-dragging:translate-y-(--sheet-drag)",
        ],
        bottom: [
          "inset-x-0 bottom-0 max-h-[85vh] border-t [--ui-slide-y:100%]",
          "data-[state=closed]:translate-y-(--sheet-drag) data-dragging:translate-y-(--sheet-drag)",
        ],
      },
    },
    defaultVariants: {
      radius: "default",
      side: "right",
    },
  },
);

export const sheetHandleVariants = cva(
  "group absolute z-10 grid cursor-grab touch-none place-content-center active:cursor-grabbing",
  {
    variants: {
      side: {
        left: "inset-y-0 right-0 w-4 [&>span]:h-10 [&>span]:w-1",
        right: "inset-y-0 left-0 w-4 [&>span]:h-10 [&>span]:w-1",
        top: "inset-x-0 bottom-0 h-5 [&>span]:h-1 [&>span]:w-10",
        bottom: "inset-x-0 top-0 h-5 [&>span]:h-1 [&>span]:w-10",
      },
    },
    defaultVariants: {
      side: "right",
    },
  },
);
