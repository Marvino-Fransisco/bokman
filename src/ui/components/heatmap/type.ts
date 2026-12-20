export type HeatmapProps = React.ComponentPropsWithoutRef<"div"> & {
  label: string;
  columns: readonly string[];
  rows: readonly { label: string; values: readonly (number | null)[] }[];
  formatValue?: (value: number) => string;
};
