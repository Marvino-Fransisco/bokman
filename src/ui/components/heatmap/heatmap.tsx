import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Table } from "../table";
import { TableBody } from "../table-body";
import { TableRow } from "../table-row";
import { TableHead } from "../table-head";
import { TableCell } from "../table-cell";
import { EmptyState } from "../empty-state";
import { intensity, formatCell } from "./resolver";
import type { HeatmapProps } from "./type";

export const Heatmap = forwardRef<HTMLDivElement, HeatmapProps>(
  ({ loading, label, columns, rows, formatValue = String, className, ...props }, ref) => {
    const values = rows
      .flatMap((row) => row.values)
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));

    const low = Math.min(...values);
    const high = Math.max(...values);

    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "min-w-0", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        {rows.length && columns.length ? (
          <Table aria-label={label}>
            <thead>
              <TableRow>
                <TableHead>{label}</TableHead>
                {columns.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
              </TableRow>
            </thead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.label}>
                  <th scope="row" className="px-3 py-2">
                    {row.label}
                  </th>
                  {columns.map((column, i) => {
                    const value = row.values[i];

                    return (
                      <TableCell key={column} className={intensity(value, low, high)}>
                        {formatCell(value, formatValue)}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <EmptyState title="No data" description={label} />
        )}
      </div>
    );
  },
);
Heatmap.displayName = "Heatmap";
