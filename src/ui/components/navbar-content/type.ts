import type { LoadingProps } from "../../common/loading/type";

export type NavbarContentProps = LoadingProps & React.ComponentPropsWithoutRef<"div"> & { menuLabel?: string };
