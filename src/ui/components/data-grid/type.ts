import type { LoadingProps } from "../../common/loading/type";
import type { Column, ColumnDef, Header, Row } from "@tanstack/react-table";
import type { toneText } from "../../common/tone/variants";
import type { features } from "./constants";
import type { useActiveCell, useGrid } from "./hook";

export type DataGridRow = { id: string; [key: string]: unknown };
export type DataGridTone = keyof typeof toneText;
export interface DataGridColumn {
  key: string;
  label: string;
  align?: "start" | "end";
  width?: number;
  pin?: boolean;
  filter?: boolean;
  group?: boolean;
  sortable?: boolean;
  render?: (row: DataGridRow) => React.ReactNode;
  tone?: (row: DataGridRow) => DataGridTone | undefined;
}
export interface DataGridSort {
  key: string;
  direction: "ascending" | "descending";
}
export interface DataGridView {
  query?: string;
  sort?: readonly DataGridSort[];
  filters?: Readonly<Record<string, string>>;
  hidden?: readonly string[];
  order?: readonly string[];
  widths?: Readonly<Record<string, number>>;
  groupBy?: readonly string[];
}
export type DataGridProps = LoadingProps &
  React.ComponentPropsWithoutRef<"div"> & {
    label: string;
    columns: readonly DataGridColumn[];
    rows: readonly DataGridRow[];
    height?: number;
    rowHeight?: number;
    selectable?: boolean;
    view?: DataGridView;
    defaultView?: DataGridView;
    onViewChange?: (view: DataGridView) => void;
    onSelectionChange?: (ids: string[]) => void;
    bulkActions?: (ids: string[]) => React.ReactNode;
    renderDetail?: (row: DataGridRow) => React.ReactNode;
    onRowOpen?: (row: DataGridRow) => void;
    toolbar?: React.ReactNode;
    exportName?: string;
    empty?: React.ReactNode;
  };

export type GridFeatures = typeof features;
export type GridState = ReturnType<typeof useGrid>;
export type GridTable = GridState["table"];
export interface GridBody {
  grid: GridState;
  columns: readonly DataGridColumn[];
  leaves: readonly GridColumn[];
  cells: ReturnType<typeof useActiveCell>;
  selectable: boolean;
  renderDetail: DataGridProps["renderDetail"];
  measure: (element: HTMLTableRowElement | null) => void;
}
export type GridRow = Row<GridFeatures, DataGridRow>;
export type GridColumn = Column<GridFeatures, DataGridRow, unknown>;
export type GridHeader = Header<GridFeatures, DataGridRow, unknown>;
export type GridDef = ColumnDef<GridFeatures, DataGridRow, unknown>;
export type GridOptions = Pick<
  DataGridProps,
  "columns" | "rows" | "selectable" | "view" | "defaultView" | "onViewChange" | "onSelectionChange" | "renderDetail"
>;
export type GridEntry = { kind: "row" | "detail"; row: GridRow };
export type GridCell = { row: number; column: number };
