export type HoverCardProps = React.ComponentPropsWithoutRef<"div"> & {
  trigger: React.ReactElement;
  openDelay?: number;
  closeDelay?: number;
};
