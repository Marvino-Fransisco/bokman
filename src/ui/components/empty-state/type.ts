export type EmptyStateProps = Omit<React.ComponentPropsWithoutRef<"section">, "title"> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  illustration?: React.ReactNode;
  action?: React.ReactNode;
};
