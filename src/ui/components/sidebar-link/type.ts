import type { LoadingProps } from "../../common/loading/type";
import type { IconName } from "../icon";

export type SidebarLinkProps = LoadingProps &
  React.ComponentPropsWithoutRef<"a"> & {
    active?: boolean;
    asChild?: boolean;
    icon?: IconName | React.ComponentType<{ size?: number }>;
  };
