export interface DateRange {
  start: string;
  end: string;
}
export type DateRangePickerProps = Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue"> & {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  presets?: readonly { label: string; value: DateRange }[];
  disabled?: boolean;
};
