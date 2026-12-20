import { forwardRef } from "react";
import { Input } from "../input";
import type { DatePickerProps } from "./type";

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(({ className, ...props }, ref) => {
  return <Input ref={ref} className={className} type="date" {...props} />;
});
DatePicker.displayName = "DatePicker";
