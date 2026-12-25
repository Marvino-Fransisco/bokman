import type { LoadingProps } from "../../common/loading/type";

export type HoverCardProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    trigger: React.ReactElement;
    openDelay?: number;
    closeDelay?: number;
  };
