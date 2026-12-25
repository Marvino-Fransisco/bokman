import type { LoadingProps } from "../../common/loading/type";

export type SidebarGroupProps = LoadingProps & React.ComponentPropsWithoutRef<"section"> & { label: string };
