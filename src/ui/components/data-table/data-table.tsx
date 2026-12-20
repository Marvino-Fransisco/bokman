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
import { useTable } from "./hook";
import type { DataTableProps } from "./type";

export const DataTable = forwardRef<HTMLDivElement, DataTableProps>(
  ({ label, columns, rows, defaultPageSize = 10, onSelectionChange, className, ...props }, ref) => {
    const { visible, filtered, page, size, sort, updateSort, setPage, resize, filter, hidden, toggle } = useTable(
      columns,
      rows,
      defaultPageSize,
    );

    const [selection, setSelection] = useState<string[]>([]);
    const selected = selection.filter((id) => rows.some((row) => row.id === id));

    return (
      <div ref={ref} className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
        <Input
          type="search"
          aria-label={"Filter " + label}
          placeholder="Filter"
          onChange={(e) => filter(e.target.value)}
        />
        <fieldset className="flex flex-wrap gap-3 text-sm">
          <legend className="sr-only">Visible columns</legend>
          {columns.map((col) => (
            <label key={col.key} className="inline-flex items-center gap-1">
              <Checkbox
                checked={!hidden.includes(col.key)}
                disabled={visible.length === 1 && visible.includes(col)}
                onCheckedChange={() => toggle(col.key)}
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
                <TableHead
                  key={col.key}
                  sort={sort?.key === col.key ? sort.direction : "none"}
                  onSort={() => updateSort(col.key)}
                >
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </thead>
          <TableBody>
            {filtered.slice((page - 1) * size, page * size).map((row) => (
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
        {!filtered.length && <EmptyState title="No results" />}
        <Pagination
          total={filtered.length}
          page={page}
          pageSize={size}
          pageCount={Math.max(1, Math.ceil(filtered.length / size))}
          onPageChange={setPage}
          onPageSizeChange={resize}
        />
      </div>
    );
  },
);
DataTable.displayName = "DataTable";
