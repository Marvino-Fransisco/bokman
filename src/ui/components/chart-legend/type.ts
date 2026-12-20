export type ChartLegendProps = React.ComponentPropsWithoutRef<"div"> & {
  series: readonly string[];
  hiddenSeries?: readonly string[];
  onHiddenChange?: (names: readonly string[]) => void;
};
