import type { LoadingProps } from "../../common/loading/type";
import type { HTMLAttributes } from "react";
import type { RadiusProps } from "../../common/radius/type";
import type { ICONS } from "./constants";

export type AlertVariant = keyof typeof ICONS;

export interface AlertProps extends LoadingProps, RadiusProps, HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
}
