import type { LoadingProps } from "../../common/loading/type";

export type EmptyStateProps = LoadingProps &
  Omit<React.ComponentPropsWithoutRef<"section">, "title"> & {
    title: React.ReactNode;
    description?: React.ReactNode;
    illustration?: React.ReactNode;
    action?: React.ReactNode;
  };
