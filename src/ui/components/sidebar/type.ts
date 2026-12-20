import type { elevationOptions } from "../../common/elevation/variants";

export type SidebarProps = React.ComponentPropsWithoutRef<"aside"> & {
  collapsible?: boolean;
  label?: string;
  elevation?: keyof typeof elevationOptions;
};
