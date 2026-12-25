import type { ReactNode } from "react";
import type { SegmentedInputProps } from "../segmented-input";

export type DateFieldParts = { day: string; month: string; year: string };

export interface DateFieldProps extends Omit<
  SegmentedInputProps,
  "segments" | "onSegmentChange" | "defaultValue" | "startSlot" | "endSlot"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  min?: string;
  max?: string;
  locale?: string;
  name?: string;
  required?: boolean;
  endSlot?: ReactNode;
}
