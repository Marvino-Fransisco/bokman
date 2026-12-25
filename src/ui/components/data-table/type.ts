import type { LoadingProps } from "../../common/loading/type";
import type { TableSort } from "../table-head";

export type DataRow = { id: string; [key: string]: string | number | null };
export interface DataColumn {
  key: string;
  label: string;
  render?: (row: DataRow) => React.ReactNode;
  menu?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  hideable?: boolean;
}
export interface DataSort {
  key: string;
  direction: Exclude<TableSort, "none">;
}
export type DataTableProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    label: string;
    columns: readonly DataColumn[];
    rows: readonly DataRow[];
    defaultPageSize?: number;
    columnMenu?: boolean;
    loadingRows?: number;
    onSelectionChange?: (ids: string[]) => void;
  };

export interface DataTableState {
  sort?: DataSort;
  filters: Readonly<Record<string, string>>;
  updateSort: (key: string) => void;
  sortBy: (key: string, direction: TableSort) => void;
  filterBy: (key: string, text: string) => void;
  toggle: (key: string) => void;
}
export interface DataColumnHeadProps {
  column: DataColumn;
  table: DataTableState;
  menu: boolean;
  single: boolean;
}
export interface DataLoadingRowsProps {
  count: number;
  columns: readonly DataColumn[];
}
