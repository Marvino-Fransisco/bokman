import type { InputProps } from "../input";

export type InputOtpProps = Omit<InputProps, "type" | "value" | "defaultValue" | "maxLength"> & {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};
