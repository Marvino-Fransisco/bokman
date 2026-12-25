import { useTable, type ExpandedState, type RowSelectionState } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  COLUMN_WIDTH,
  DETAIL_HEIGHT,
  MAX_WIDTH,
  MIN_WIDTH,
  OVERSCAN,
  PAGE,
  SELECT,
  SELECT_WIDTH,
  features,
} from "./constants";
import { compareValues, filterView, hiddenView, matchExpression, resolveUpdate, sortView, viewState } from "./resolver";
import type { DataGridView, GridCell, GridDef, GridEntry, GridOptions, GridRow } from "./type";

const selectDef: GridDef = {
  id: SELECT,
  size: SELECT_WIDTH,
  enableSorting: false,
  enableHiding: false,
  enableResizing: false,
  enableGrouping: false,
  enableColumnFilter: false,
  enableGlobalFilter: false,
};

function useView({ view, defaultView, onViewChange }: Pick<GridOptions, "view" | "defaultView" | "onViewChange">) {
  const [inner, setInner] = useState<DataGridView>(defaultView ?? {});
  const current = view ?? inner;

  const change = (patch: DataGridView) => {
    const next = { ...current, ...patch };

    setInner(next);
    onViewChange?.(next);
  };

  return [current, change] as const;
}

export function useGrid(options: GridOptions) {
  const { columns, rows, selectable = false, onSelectionChange, renderDetail } = options;
  const [view, change] = useView(options);
  const [expanded, setExpanded] = useState<ExpandedState>(true);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [opened, setOpened] = useState<readonly string[]>([]);

  const defs = useMemo<GridDef[]>(
    () => [
      ...(selectable ? [selectDef] : []),
      ...columns.map((col): GridDef => ({
        id: col.key,
        accessorFn: (row) => row[col.key] ?? undefined,
        size: col.width ?? COLUMN_WIDTH,
        minSize: MIN_WIDTH,
        maxSize: MAX_WIDTH,
        enableSorting: col.sortable !== false,
        sortUndefined: "last",
        sortFn: (left, right, id) => compareValues(left.getValue(id), right.getValue(id)),
        filterFn: (row, id, value) => matchExpression(row.getValue(id), String(value ?? "")),
      })),
    ],
    [columns, selectable],
  );

  const data = useMemo(() => [...rows], [rows]);
  const saved = JSON.stringify(view);
  const keys = JSON.stringify(columns.map((col) => col.key));
  const pins = JSON.stringify(columns.filter((col) => col.pin).map((col) => col.key));

  const state = useMemo(
    () => viewState(JSON.parse(saved) as DataGridView, JSON.parse(keys) as string[]),
    [saved, keys],
  );

  const fixed = useMemo(
    () => ({
      columnOrder: [SELECT, ...state.columnOrder],
      columnPinning: { start: [...(selectable ? [SELECT] : []), ...(JSON.parse(pins) as string[])], end: [] },
    }),
    [state, pins, selectable],
  );

  const table = useTable({
    features,
    columns: defs,
    data,
    getRowId: (row) => row.id,
    state: { ...state, ...fixed, expanded, rowSelection },
    columnResizeMode: "onChange",
    sortDescFirst: false,
    autoResetExpanded: false,
    groupedColumnMode: false,
    enableSubRowSelection: true,
    globalFilterFn: (row, id, value) => matchExpression(row.getValue(id), String(value ?? "")),
    getColumnCanGlobalFilter: (column) => column.id !== SELECT,
    onGlobalFilterChange: (updater) => change({ query: String(resolveUpdate(updater, state.globalFilter) ?? "") }),
    onSortingChange: (updater) => change({ sort: sortView(resolveUpdate(updater, state.sorting)) }),
    onColumnFiltersChange: (updater) => change({ filters: filterView(resolveUpdate(updater, state.columnFilters)) }),
    onColumnVisibilityChange: (updater) =>
      change({ hidden: hiddenView(resolveUpdate(updater, state.columnVisibility)) }),
    onColumnOrderChange: (updater) =>
      change({ order: resolveUpdate(updater, state.columnOrder).filter((key) => key !== SELECT) }),
    onColumnSizingChange: (updater) => change({ widths: resolveUpdate(updater, state.columnSizing) }),
    onGroupingChange: (updater) => change({ groupBy: resolveUpdate(updater, state.grouping) }),
    onExpandedChange: (updater) => setExpanded(resolveUpdate(updater, expanded)),
    onRowSelectionChange: (updater) => {
      const next = resolveUpdate(updater, rowSelection);

      setRowSelection(next);
      onSelectionChange?.(Object.keys(next).filter((id) => next[id] && rows.some((row) => row.id === id)));
    },
  });

  const entries = table.getRowModel().rows.flatMap((row): GridEntry[] => {
    const detail = renderDetail && !row.getIsGrouped() && opened.includes(row.id);

    return detail
      ? [
          { kind: "row", row },
          { kind: "detail", row },
        ]
      : [{ kind: "row", row }];
  });

  return {
    table,
    view,
    change,
    entries,
    opened,
    order: state.columnOrder,
    selected: Object.keys(rowSelection).filter((id) => rowSelection[id] && rows.some((row) => row.id === id)),
    toggleDetail(row: GridRow) {
      setOpened(opened.includes(row.id) ? opened.filter((id) => id !== row.id) : [...opened, row.id]);
    },
  };
}

export function useWindow(entries: readonly GridEntry[], rowHeight: number, height: number) {
  const scroll = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  const head = useCallback((element: HTMLTableSectionElement | null) => {
    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => setOffset(element.offsetHeight));

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const virtual = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scroll.current,
    estimateSize: (index) => (entries[index]?.kind === "detail" ? DETAIL_HEIGHT : rowHeight),
    getItemKey: (index) => (entries[index]?.kind ?? "") + (entries[index]?.row.id ?? index),
    overscan: OVERSCAN,
    initialRect: { width: 0, height },
    scrollPaddingStart: offset,
  });

  return { scroll, virtual, head, offset };
}

export function useActiveCell(rows: number, columns: number, reveal: (row: number) => void) {
  const [cell, setCell] = useState<GridCell>({ row: 0, column: 0 });
  const pending = useRef(false);

  const active = {
    row: Math.min(cell.row, Math.max(0, rows - 1)),
    column: Math.min(cell.column, Math.max(0, columns - 1)),
  };

  const moves: Record<string, GridCell> = {
    ArrowUp: { ...active, row: active.row - 1 },
    ArrowDown: { ...active, row: active.row + 1 },
    ArrowLeft: { ...active, column: active.column - 1 },
    ArrowRight: { ...active, column: active.column + 1 },
    PageUp: { ...active, row: active.row - PAGE },
    PageDown: { ...active, row: active.row + PAGE },
    Home: { ...active, column: 0 },
    End: { ...active, column: columns - 1 },
  };

  return {
    active,
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      const next = moves[event.key];

      if (!next || (event.target as HTMLElement).closest("input, select, textarea")) {
        return false;
      }

      event.preventDefault();
      pending.current = true;

      const row = Math.max(0, Math.min(rows - 1, next.row));

      setCell({ row, column: Math.max(0, Math.min(columns - 1, next.column)) });
      reveal(row);

      return true;
    },
    cellProps(row: number, column: number) {
      const current = row === active.row && column === active.column;

      return {
        tabIndex: current ? 0 : -1,
        onFocus: () => setCell({ row, column }),
        ref: (element: HTMLTableCellElement | null) => {
          if (element && current && pending.current) {
            pending.current = false;
            element.focus({ preventScroll: false });
          }
        },
      };
    },
  };
}
