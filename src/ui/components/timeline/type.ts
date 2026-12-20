export type TimelineProps = React.ComponentPropsWithoutRef<"ol"> & {
  events: readonly { id: string; title: React.ReactNode; date: string; description?: React.ReactNode }[];
  empty?: React.ReactNode;
};
