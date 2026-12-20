export type SparklineProps = Omit<React.ComponentPropsWithoutRef<"svg">, "children"> & {
  data: readonly number[];
  label: string;
};
