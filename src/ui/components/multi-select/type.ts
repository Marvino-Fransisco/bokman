import type { CommandItem } from "../command";

export type MultiSelectProps = Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue"> & {
  label: string;
  options: readonly CommandItem[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (next: readonly string[]) => void;
  disabled?: boolean;
  name?: string;
};
