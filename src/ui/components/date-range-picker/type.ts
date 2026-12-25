import type { DateFieldProps } from "../date-field";
import type { WeekStart } from "../../common/date/type";
import type { ControlSize } from "../../common/control/type";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";

export interface DateRange {
  start: string;
  end: string;
}

export type DateRangePickerVariant = "field" | "button" | "inline";

export type DateRangePreset = { label: string; value: DateRange };

export type DateRangePickerProps = LoadingProps &
  RadiusProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> & {
    variant?: DateRangePickerVariant;
    value?: DateRange;
    defaultValue?: DateRange;
    onValueChange?: (range: DateRange) => void;
    presets?: readonly DateRangePreset[];
    min?: string;
    max?: string;
    isDateDisabled?: (date: string) => boolean;
    weekStartsOn?: WeekStart;
    locale?: string;
    months?: 1 | 2;
    placeholder?: string;
    size?: ControlSize;
    disabled?: boolean;
  };

export interface DateRangePanelProps extends RadiusProps {
  range: DateRange;
  presets: readonly DateRangePreset[];
  bordered: boolean;
  calendar: Pick<DateRangePickerProps, "min" | "max" | "isDateDisabled" | "weekStartsOn" | "locale" | "months">;
  onRangeChange: (range: DateRange) => void;
}

export interface DateRangeFieldsProps {
  range: DateRange;
  field: Pick<DateFieldProps, "min" | "max" | "locale" | "disabled" | "size" | "radius" | "invalid">;
  describedBy?: string;
  onRangeChange: (range: DateRange) => void;
}
