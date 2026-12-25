import type { LoadingProps } from "../../common/loading/type";
import type { InputProps } from "../input";

export type InputOtpProps = LoadingProps &
  Omit<InputProps, "type" | "value" | "defaultValue" | "maxLength"> & {
    length?: number;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
  };
