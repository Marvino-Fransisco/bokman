import type { LoadingProps } from "../../common/loading/type";
import type { OPERATORS } from "./constants";

export type FilterBarOperator = keyof typeof OPERATORS;
export type FilterBarFieldType = "text" | "number" | "select";
export interface FilterBarField {
  key: string;
  label: string;
  type?: FilterBarFieldType;
  options?: readonly { id: string; label: string }[];
}
export interface FilterBarFilter {
  id: string;
  field: string;
  operator: FilterBarOperator;
  value?: string;
  to?: string;
}
export type FilterBarDraft = Omit<FilterBarFilter, "id">;
export type FilterBarProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> & {
    label?: string;
    fields: readonly FilterBarField[];
    value?: readonly FilterBarFilter[];
    defaultValue?: readonly FilterBarFilter[];
    onValueChange?: (filters: FilterBarFilter[]) => void;
    count?: number;
    actions?: React.ReactNode;
  };
export type FilterBarOptions = Pick<FilterBarProps, "fields" | "value" | "defaultValue" | "onValueChange">;
