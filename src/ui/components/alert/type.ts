import type { HTMLAttributes } from "react";
import type { ICONS } from "./constants";

export type AlertVariant = keyof typeof ICONS;

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
}
