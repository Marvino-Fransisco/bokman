import type { LoadingProps } from "../../common/loading/type";
import type { CommandItem } from "../command";

export type MultiSelectProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue"> & {
    label: string;
    options: readonly CommandItem[];
    value?: readonly string[];
    defaultValue?: readonly string[];
    onValueChange?: (next: readonly string[]) => void;
    disabled?: boolean;
    name?: string;
  };
