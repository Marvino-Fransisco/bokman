export interface ChartSyncValue {
  date: string | null;
  setDate: (date: string | null) => void;
}
export type ChartSyncProps = React.ComponentPropsWithoutRef<"div"> & {
  date?: string | null;
  onDateChange?: (date: string | null) => void;
};
