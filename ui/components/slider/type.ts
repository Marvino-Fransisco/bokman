import type { Slider } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

export interface SliderProps extends Omit<ComponentPropsWithoutRef<typeof Slider.Root>, "asChild" | "children"> {
  label: string;
}
