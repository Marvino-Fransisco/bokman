import { cva } from "class-variance-authority";
import { radiusOptions } from "../../common/radius/variants";

export const tableHeadTriggerVariants = cva(
  [
    "ui-press group/head -mx-1.5 inline-flex ui-target cursor-pointer items-center gap-1 px-1.5 py-0.5 outline-none",
    "hover:bg-light hover:text-primary focus-visible:ring-1 focus-visible:ring-primary",
    "data-[state=open]:bg-light data-[state=open]:text-primary",
  ],
  {
    variants: { radius: radiusOptions, active: { true: "text-primary", false: "" } },
    defaultVariants: { radius: "default", active: false },
  },
);

export const tableHeadActionVariants = cva(
  [
    "ui-target flex w-full cursor-pointer items-center gap-2 px-2 py-1.5 text-start text-sm font-normal transition-colors duration-100 outline-none select-none",
    "hover:bg-light focus-visible:bg-light",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: { radius: radiusOptions, active: { true: "font-medium text-primary", false: "text-primary" } },
    defaultVariants: { radius: "default", active: false },
  },
);
