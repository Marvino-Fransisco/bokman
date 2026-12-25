import type { SVGAttributes } from "react";
import type { ICONS } from "./constants";

export type IconName = keyof typeof ICONS;

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  label?: string;
}
