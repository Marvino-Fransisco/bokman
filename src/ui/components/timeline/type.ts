import type { LoadingProps } from "../../common/loading/type";

export type TimelineProps = LoadingProps &
  React.ComponentPropsWithoutRef<"ol"> & {
    events: readonly { id: string; title: React.ReactNode; date: string; description?: React.ReactNode }[];
    empty?: React.ReactNode;
  };
