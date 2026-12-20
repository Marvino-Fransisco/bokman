export type ScatterChartProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  label: string;
  formatValue?: (value: number) => string;
  data: readonly { x: number; y: number; label?: string }[];
  xLabel?: string;
  yLabel?: string;
};
