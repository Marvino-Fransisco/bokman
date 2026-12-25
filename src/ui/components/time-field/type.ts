import type { ReactNode } from "react";
import type { SegmentedInputProps } from "../segmented-input";

export type TimeFieldParts = { hour: string; minute: string; period: string };
export type HourCycle = 12 | 24;

export interface TimeFieldProps extends Omit<
  SegmentedInputProps,
  "segments" | "onSegmentChange" | "defaultValue" | "startSlot" | "endSlot"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (time: string) => void;
  hourCycle?: HourCycle;
  min?: string;
  max?: string;
  name?: string;
  required?: boolean;
  endSlot?: ReactNode;
}
