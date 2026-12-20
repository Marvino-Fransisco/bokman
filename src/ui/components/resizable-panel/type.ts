export type ResizablePanelProps = React.ComponentPropsWithoutRef<"div"> & {
  first: React.ReactNode;
  second: React.ReactNode;
  label: string;
  min?: number;
  max?: number;
  size?: number;
  defaultSize?: number;
  onSizeChange?: (size: number) => void;
};
