import type { CommandItem } from "../command";

export type ComboboxProps = Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue"> & {
  label: string;
  options: readonly CommandItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  disabled?: boolean;
  name?: string;
};
