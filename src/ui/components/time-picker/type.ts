import type { ReactNode } from "react";
import type { ControlSize } from "../../common/control/type";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";
import type { HourCycle } from "../time-field";

export type TimePickerVariant = "field" | "button" | "icon" | "inline";

export interface TimePickerProps
  extends LoadingProps, RadiusProps, Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  variant?: TimePickerVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (time: string) => void;
  hourCycle?: HourCycle;
  step?: number;
  min?: string;
  max?: string;
  placeholder?: ReactNode;
  size?: ControlSize;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}

export interface TimeColumnProps extends RadiusProps {
  label: string;
  items: readonly { key: string; label: string; selected: boolean; disabled?: boolean }[];
  onPick: (key: string) => void;
}

export interface TimeColumnsProps extends RadiusProps {
  value: string;
  hourCycle: HourCycle;
  step: number;
  min?: string;
  max?: string;
  bordered: boolean;
  onValueChange: (time: string) => void;
}
