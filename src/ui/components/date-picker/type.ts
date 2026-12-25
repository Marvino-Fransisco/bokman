import type { ReactNode } from "react";
import type { WeekStart } from "../../common/date/type";
import type { ControlSize } from "../../common/control/type";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";

export type DatePickerVariant = "field" | "button" | "icon" | "inline";

export interface DatePickerProps
  extends LoadingProps, RadiusProps, Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  variant?: DatePickerVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  min?: string;
  max?: string;
  isDateDisabled?: (date: string) => boolean;
  weekStartsOn?: WeekStart;
  locale?: string;
  placeholder?: ReactNode;
  format?: Intl.DateTimeFormatOptions;
  size?: ControlSize;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  closeOnSelect?: boolean;
}
