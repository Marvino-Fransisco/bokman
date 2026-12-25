import type { LoadingProps } from "../../common/loading/type";
import type { CommandItem } from "../command";

export type ComboboxProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue"> & {
    label: string;
    options: readonly CommandItem[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (next: string) => void;
    disabled?: boolean;
    name?: string;
  };
