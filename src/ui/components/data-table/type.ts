export type DataRow = { id: string; [key: string]: string | number | null };
export interface DataColumn {
  key: string;
  label: string;
  render?: (row: DataRow) => React.ReactNode;
}
export interface DataSort {
  key: string;
  direction: "ascending" | "descending";
}
export type DataTableProps = React.ComponentPropsWithoutRef<"div"> & {
  label: string;
  columns: readonly DataColumn[];
  rows: readonly DataRow[];
  defaultPageSize?: number;
  onSelectionChange?: (ids: string[]) => void;
};
