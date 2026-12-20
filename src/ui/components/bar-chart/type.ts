export type BarChartProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  label: string;
  formatValue?: (value: number) => string;
  data: readonly { label: string; value: number }[];
};
