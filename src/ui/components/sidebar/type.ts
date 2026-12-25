import type { elevationOptions } from "../../common/elevation/variants";
import type { LoadingProps } from "../../common/loading/type";

export type SidebarProps = LoadingProps &
  React.ComponentPropsWithoutRef<"aside"> & {
    collapsible?: boolean;
    resizable?: boolean;
    defaultWidth?: number;
    onWidthChange?: (width: number) => void;
    label?: string;
    elevation?: keyof typeof elevationOptions;
  };
