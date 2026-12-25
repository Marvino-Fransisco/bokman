"use client";
import { forwardRef, useState } from "react";
import { cn } from "../../util";
import { Table } from "../table";
import { TableBody } from "../table-body";
import { TableCell } from "../table-cell";
import { TableHead } from "../table-head";
import { TableRow } from "../table-row";
import { Input } from "../input";
import { Checkbox } from "../checkbox";
import { Pagination } from "../pagination";
import { EmptyState } from "../empty-state";
import { CELL_WIDTHS, LOADING_ROWS } from "./constants";
import { useTable } from "./hook";
import type { DataColumnHeadProps, DataLoadingRowsProps, DataTableProps } from "./type";

function ColumnHead({ column, table, menu, single }: DataColumnHeadProps) {
  const direction = table.sort?.key === column.key ? table.sort.direction : "none";
  const sortable = column.sortable !== false;

  if (!menu || column.menu === false) {
    return (
      <TableHead sort={direction} onSort={sortable ? () => table.updateSort(column.key) : undefined}>
        {column.label}
      </TableHead>
    );
  }

  return (
    <TableHead
      menu
      menuLabel={`${column.label} options`}
      sort={direction}
      filter={table.filters[column.key] ?? ""}
      filterPlaceholder={`Filter ${column.label}`}
      onSortChange={sortable ? (next) => table.sortBy(column.key, next) : undefined}
      onFilterChange={column.filterable === false ? undefined : (text) => table.filterBy(column.key, text)}
      onHide={column.hideable === false || single ? undefined : () => table.toggle(column.key)}
    >
      {column.label}
    </TableHead>
  );
}

function LoadingRows({ count, columns }: DataLoadingRowsProps) {
  return Array.from({ length: count }, (_, row) => (
    <TableRow key={row} aria-hidden>
      <TableCell>
        <span className="ui-skeleton block size-4" />
      </TableCell>
      {columns.map((col, index) => (
        <TableCell key={col.key}>
          <span className={cn("ui-skeleton block h-4", CELL_WIDTHS[(row + index) % CELL_WIDTHS.length])} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

export const DataTable = forwardRef<HTMLDivElement, DataTableProps>((properties, ref) => {
  const { label, columns, rows, defaultPageSize = 10, columnMenu = true, loading, ...rest } = properties;
  const { loadingRows = LOADING_ROWS, onSelectionChange, className, ...props } = rest;
  const table = useTable(columns, rows, defaultPageSize);
  const { visible, filtered, page, size, hidden } = table;
  const [selection, setSelection] = useState<string[]>([]);
  const selected = selection.filter((id) => rows.some((row) => row.id === id));
  const single = visible.length === 1;

  return (
    <div ref={ref} aria-busy={loading || undefined} className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
      <Input
        type="search"
        aria-label={"Filter " + label}
        placeholder="Filter"
        loading={loading}
        onChange={(e) => table.filter(e.target.value)}
      />
      <fieldset className="flex flex-wrap gap-3 text-sm" disabled={loading}>
        <legend className="sr-only">Visible columns</legend>
        {columns.map((col) => (
          <label key={col.key} className="inline-flex items-center gap-1">
            <Checkbox
              checked={!hidden.includes(col.key)}
              disabled={single && visible.includes(col)}
              onCheckedChange={() => table.toggle(col.key)}
            />
            {col.label}
          </label>
        ))}
      </fieldset>
      <Table aria-label={label}>
        <thead>
          <TableRow>
            <TableHead>
              <span className="sr-only">Selection</span>
            </TableHead>
            {visible.map((col) => (
              <ColumnHead key={col.key} column={col} table={table} menu={columnMenu} single={single} />
            ))}
          </TableRow>
        </thead>
        <TableBody>
          {loading && <LoadingRows count={loadingRows} columns={visible} />}
          {!loading &&
            filtered.slice((page - 1) * size, page * size).map((row) => (
              <TableRow key={row.id} selected={selected.includes(row.id)}>
                <TableCell>
                  <Checkbox
                    aria-label={"Select " + row.id}
                    checked={selected.includes(row.id)}
                    onCheckedChange={(checked) => {
                      const next = checked ? [...selected, row.id] : selected.filter((id) => id !== row.id);

                      setSelection(next);
                      onSelectionChange?.(next);
                    }}
                  />
                </TableCell>
                {visible.map((col) => (
                  <TableCell key={col.key}>{col.render ? col.render(row) : row[col.key]}</TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
      </Table>
      {!loading && !filtered.length && <EmptyState title="No results" />}
      <Pagination
        total={filtered.length}
        page={page}
        pageSize={size}
        pageCount={Math.max(1, Math.ceil(filtered.length / size))}
        loading={loading}
        onPageChange={table.setPage}
        onPageSizeChange={table.resize}
      />
    </div>
  );
});
DataTable.displayName = "DataTable";
