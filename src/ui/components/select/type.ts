import type { VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { selectVariants } from "./variants";

export type SelectOption = {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  keywords?: string;
  disabled?: boolean;
};

export type SelectSearchContext = { signal: AbortSignal };

export type SelectSearch = (
  query: string,
  context: SelectSearchContext,
) => readonly SelectOption[] | Promise<readonly SelectOption[]>;

export type SelectStatus = "idle" | "loading" | "error";

export interface SelectSearchOptions {
  options: readonly SelectOption[];
  onSearch?: SelectSearch;
  debounce: number;
}

export interface SelectNavigationOptions {
  items: readonly SelectOption[];
  typeahead: boolean;
  onPick: (option: SelectOption) => void;
}

export interface SelectSearchFieldProps {
  id: string;
  label: string;
  query: string;
  busy: boolean;
  onQueryChange: (query: string) => void;
}

export interface SelectListProps {
  id: string;
  items: readonly SelectOption[];
  value: string;
  active: number;
  status: SelectStatus;
  focusable: boolean;
  emptyMessage: ReactNode;
  errorMessage: ReactNode;
  radius: VariantProps<typeof selectVariants>["radius"];
  onActiveChange: (index: number) => void;
  onPick: (option: SelectOption) => void;
}

export interface SelectProps
  extends
    LoadingProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "children">,
    VariantProps<typeof selectVariants> {
  options?: readonly SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: ReactNode;
  required?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: SelectSearch;
  debounce?: number;
  emptyMessage?: ReactNode;
  errorMessage?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
