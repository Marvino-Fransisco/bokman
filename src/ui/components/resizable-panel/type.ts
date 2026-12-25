import type { LoadingProps } from "../../common/loading/type";

export type ResizablePanelProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    first: React.ReactNode;
    second: React.ReactNode;
    label: string;
    min?: number;
    max?: number;
    size?: number;
    defaultSize?: number;
    onSizeChange?: (size: number) => void;
  };
