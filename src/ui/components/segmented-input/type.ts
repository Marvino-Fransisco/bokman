import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { segmentedInputVariants } from "./variants";

export type SegmentedInputNumber = {
  kind: "number";
  key: string;
  label: string;
  value: string;
  min: number;
  max: number;
  length: number;
  placeholder: string;
};

export type SegmentedInputChoice = {
  kind: "choice";
  key: string;
  label: string;
  value: string;
  options: readonly string[];
  placeholder: string;
};

export type SegmentedInputLiteral = { kind: "literal"; key: string; text: string };

export type SegmentedInputField = SegmentedInputNumber | SegmentedInputChoice;
export type SegmentedInputEdit = { value?: string; move?: number };

export interface SegmentedInputFieldProps {
  segment: SegmentedInputField;
  disabled?: boolean;
  onValueChange: (value: string) => void;
}

export type SegmentedInputSegment = SegmentedInputNumber | SegmentedInputChoice | SegmentedInputLiteral;

export interface SegmentedInputProps
  extends LoadingProps, Omit<HTMLAttributes<HTMLDivElement>, "onChange">, VariantProps<typeof segmentedInputVariants> {
  segments: readonly SegmentedInputSegment[];
  onSegmentChange: (key: string, value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  startSlot?: ReactNode;
  endSlot?: ReactNode;
}
