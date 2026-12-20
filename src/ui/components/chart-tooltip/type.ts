export type ChartTooltipProps = React.ComponentPropsWithoutRef<"div"> & {
  label: string;
  items: readonly { name: string; value: React.ReactNode }[];
};
