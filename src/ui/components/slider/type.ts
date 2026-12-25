import type { LoadingProps } from "../../common/loading/type";
import type { Slider } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import type { RadiusProps } from "../../common/radius/type";

export interface SliderProps
  extends LoadingProps, RadiusProps, Omit<ComponentPropsWithoutRef<typeof Slider.Root>, "asChild" | "children"> {
  label: string;
}
