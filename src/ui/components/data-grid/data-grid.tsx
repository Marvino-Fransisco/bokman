"use client";
import { Icon } from "../icon";
import { forwardRef, type CSSProperties } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { toneText } from "../../common/tone/variants";
import { cn } from "../../util";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { EmptyState } from "../empty-state";
import { Input } from "../input";
import { Select } from "../select";
import { Popover } from "../popover";
import { HEIGHT, RESIZE_STEP, ROW_HEIGHT, SELECT, SORT_ICONS, SORT_NAMES } from "./constants";
import { useActiveCell, useGrid, useWindow } from "./hook";
import { countLeaves, download, moveKey, toCsv } from "./resolver";
import type {
  DataGridColumn,
  DataGridProps,
  GridBody,
  GridColumn,
  GridHeader,
  GridRow,
  GridState,
  GridTable,
} from "./type";

const CELL =
  "border-b border-border bg-base px-3 py-2 align-middle outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-primary";

function pin(column: GridColumn) {
  return {
    style: { "--pin": column.getStart("start") + "px" } as CSSProperties,
    className: column.getIsPinned() ? "sticky start-(--pin) z-10" : undefined,
  };
}

function size(name: string, value: number) {
  return { [name]: value + "px" } as CSSProperties;
}

function headCell(header: GridHeader, grid: GridState, col: DataGridColumn | undefined) {
  const { table } = grid;
  const column = header.column;
  const order = column.getIsSorted();
  const sort = order ? SORT_NAMES[order] : "none";
  const icon = SORT_ICONS[sort];

  return (
    <th
      key={header.id}
      scope="col"
      aria-sort={col && column.getCanSort() ? sort : undefined}
      style={pin(column).style}
      className={cn("relative border-b border-border bg-base px-3 py-2 font-medium text-muted", pin(column).className)}
    >
      {!col && (
        <Checkbox
          aria-label="Select all rows"
          checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && "indeterminate")}
          onCheckedChange={(checked) => table.toggleAllRowsSelected(checked === true)}
        />
      )}
      {col && !column.getCanSort() && <span className="block truncate">{col.label}</span>}
      {col && column.getCanSort() && (
        <button
          type="button"
          title="Shift-click to sort by several columns"
          onClick={column.getToggleSortingHandler()}
          className={cn(
            "ui-press ui-target inline-flex max-w-full cursor-pointer items-center gap-1 outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-primary",
            col.align === "end" && "float-end",
          )}
        >
          <span className="truncate">{col.label}</span>
          <Icon name={icon} size={14} aria-hidden className="shrink-0" />
          {order && (grid.view.sort?.length ?? 0) > 1 && <span className="text-xs">{column.getSortIndex() + 1}</span>}
        </button>
      )}
      {col && (
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={"Resize " + col.label}
          aria-valuenow={column.getSize()}
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          onKeyDown={(event) => {
            const step = { ArrowLeft: -RESIZE_STEP, ArrowRight: RESIZE_STEP }[event.key];

            if (step) {
              event.preventDefault();
              table.setColumnSizing((old) => ({ ...old, [column.id]: column.getSize() + step }));
            }
          }}
          className="absolute inset-y-0 end-0 w-1.5 cursor-col-resize touch-none outline-none hover:bg-border focus-visible:bg-primary"
        />
      )}
    </th>
  );
}

function filterCell(column: GridColumn, col: DataGridColumn | undefined) {
  return (
    <th
      key={column.id}
      style={pin(column).style}
      className={cn("border-b border-border bg-base px-1 py-1 font-normal", pin(column).className)}
    >
      {col?.filter && (
        <Input
          type="search"
          aria-label={"Filter " + col.label}
          placeholder="Filter"
          title="Text, or for numbers: >3, <=2, 1..5"
          value={String(column.getFilterValue() ?? "")}
          onChange={(event) => column.setFilterValue(event.target.value)}
          className="w-full"
        />
      )}
    </th>
  );
}

function columnMenu(table: GridTable, columns: readonly DataGridColumn[], order: readonly string[]) {
  const grouped = table.getAllLeafColumns().find((column) => column.getIsGrouped())?.id;
  const groups = columns.filter((col) => col.group);
  const sorted = order.flatMap((key) => columns.filter((col) => col.key === key));

  return (
    <Popover label="Columns" align="end" trigger={<Button variant="outline">Columns</Button>}>
      <ul className="flex flex-col gap-1">
        {sorted.map((col, position) => (
          <li key={col.key} className="flex items-center gap-2">
            <Checkbox
              aria-label={"Show " + col.label}
              checked={table.getColumn(col.key)?.getIsVisible() ?? true}
              disabled={table.getVisibleLeafColumns().length <= 2 && table.getColumn(col.key)?.getIsVisible()}
              onCheckedChange={(checked) => table.getColumn(col.key)?.toggleVisibility(checked === true)}
            />
            <span className="min-w-0 flex-1 truncate">{col.label}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={"Move " + col.label + " up"}
              disabled={position === 0}
              onClick={() => table.setColumnOrder(moveKey(order, col.key, -1))}
            >
              <span aria-hidden>↑</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={"Move " + col.label + " down"}
              disabled={position === sorted.length - 1}
              onClick={() => table.setColumnOrder(moveKey(order, col.key, 1))}
            >
              <span aria-hidden>↓</span>
            </Button>
          </li>
        ))}
      </ul>
      {groups.length > 0 && (
        <div className="mt-3">
          <Select
            aria-label="Group by"
            clearable
            searchable={false}
            placeholder="No grouping"
            value={grouped ?? ""}
            onValueChange={(key) => table.setGrouping(key ? [key] : [])}
            options={groups.map((col) => ({ value: col.key, label: `Group by ${col.label}` }))}
          />
        </div>
      )}
    </Popover>
  );
}

function groupCell(row: GridRow, span: number, label: string | undefined, props: object) {
  const icon = row.getIsExpanded() ? "chevron-down" : "chevron-right";

  return (
    <td colSpan={span} className={cn(CELL, "bg-light font-medium")} {...props}>
      <button
        type="button"
        aria-expanded={row.getIsExpanded()}
        onClick={row.getToggleExpandedHandler()}
        className="ui-press ui-target sticky start-3 inline-flex cursor-pointer items-center gap-1.5 outline-none focus-visible:ring-1 focus-visible:ring-primary"
      >
        <Icon name={icon} size={14} aria-hidden />
        {label}: {String(row.groupingValue ?? "None")}
        <span className="font-normal text-muted">({countLeaves(row.subRows)})</span>
      </button>
    </td>
  );
}

function detailToggle(grid: GridState, row: GridRow) {
  const open = grid.opened.includes(row.id);
  const icon = open ? "chevron-down" : "chevron-right";

  return (
    <Button
      variant="ghost"
      size="icon"
      className="me-1 align-middle"
      aria-label={(open ? "Hide details of " : "Show details of ") + row.id}
      aria-expanded={open}
      onClick={() => grid.toggleDetail(row)}
    >
      <Icon name={icon} size={14} aria-hidden />
    </Button>
  );
}

function leafCell(body: GridBody, row: GridRow, column: GridColumn, index: number, position: number) {
  const col = body.columns.find((item) => item.key === column.id);
  const first = body.leaves.find((item) => item.id !== SELECT)?.id;

  return (
    <td
      key={column.id}
      style={pin(column).style}
      className={cn(
        CELL,
        "truncate tabular-nums group-hover/row:bg-light",
        row.getIsSelected() && "bg-light",
        pin(column).className,
        col?.align === "end" && "text-end",
        toneText[col?.tone?.(row.original) ?? "default"],
      )}
      {...body.cells.cellProps(index, position)}
    >
      {!col && (
        <Checkbox
          aria-label={"Select " + row.id}
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(checked === true)}
        />
      )}
      {col && column.id === first && body.renderDetail && detailToggle(body.grid, row)}
      {col && (col.render ? col.render(row.original) : String(row.original[col.key] ?? ""))}
    </td>
  );
}

function entryRow(body: GridBody, index: number, key: React.Key) {
  const { kind, row } = body.grid.entries[index]!;
  const span = body.leaves.length;
  const group = body.columns.find((col) => col.key === row.groupingColumnId)?.label;

  if (kind === "detail") {
    return (
      <tr key={key} data-index={index} ref={body.measure}>
        <td colSpan={span} className={cn(CELL, "bg-light")} {...body.cells.cellProps(index, 0)}>
          {body.renderDetail?.(row.original)}
        </td>
      </tr>
    );
  }

  if (row.getIsGrouped()) {
    return (
      <tr key={key} data-index={index} ref={body.measure} aria-rowindex={index + 2}>
        {groupCell(row, span, group, body.cells.cellProps(index, 0))}
      </tr>
    );
  }

  return (
    <tr
      key={key}
      data-index={index}
      ref={body.measure}
      aria-rowindex={index + 2}
      aria-selected={body.selectable ? row.getIsSelected() : undefined}
      className="group/row"
    >
      {body.leaves.map((column, position) => leafCell(body, row, column, index, position))}
    </tr>
  );
}

function spacer(span: number, height: number) {
  return (
    height > 0 && (
      <tr aria-hidden>
        <td colSpan={span} style={size("--gap", height)} className="h-(--gap) p-0" />
      </tr>
    )
  );
}

function exportRows(grid: GridState, columns: readonly DataGridColumn[], name: string) {
  const shown = grid.table.getVisibleLeafColumns().flatMap((column) => columns.filter((col) => col.key === column.id));
  const leaves = grid.table.getSortedRowModel().flatRows.filter((row) => !row.getIsGrouped());

  download(
    name,
    toCsv(
      shown,
      leaves.map((row) => row.original),
    ),
  );
}

function act(event: React.KeyboardEvent<HTMLElement>, body: GridBody, onRowOpen: DataGridProps["onRowOpen"]) {
  const row = body.grid.entries[body.cells.active.row]?.row;
  const onCell = (event.target as HTMLElement).tagName === "TD";

  if (body.cells.onKeyDown(event) || !row || !onCell) {
    return;
  }

  if (event.key === " " && body.selectable) {
    event.preventDefault();
    row.toggleSelected();
  }

  if (event.key !== "Enter") {
    return;
  }

  if (row.getIsGrouped()) {
    row.toggleExpanded();
  } else if (onRowOpen) {
    onRowOpen(row.original);
  } else if (body.renderDetail) {
    body.grid.toggleDetail(row);
  }
}

function selectionBar(grid: GridState, bulkActions: DataGridProps["bulkActions"]) {
  return (
    grid.selected.length > 0 && (
      <div role="status" className="flex flex-wrap items-center gap-2 text-sm">
        <span>{grid.selected.length} selected</span>
        {bulkActions?.(grid.selected)}
        <Button variant="ghost" onClick={() => grid.table.resetRowSelection(true)}>
          Clear selection
        </Button>
      </div>
    )
  );
}

export const DataGrid = forwardRef<HTMLDivElement, DataGridProps>(
  (
    {
      loading,
      label,
      columns,
      rows,
      height = HEIGHT,
      rowHeight = ROW_HEIGHT,
      selectable = false,
      view,
      defaultView,
      onViewChange,
      onSelectionChange,
      bulkActions,
      renderDetail,
      onRowOpen,
      toolbar,
      exportName = "export.csv",
      empty = "No results",
      className,
      ...props
    },
    ref,
  ) => {
    const grid = useGrid({
      columns,
      rows,
      selectable,
      view,
      defaultView,
      onViewChange,
      onSelectionChange,
      renderDetail,
    });

    const { table, entries } = grid;
    const { scroll, virtual, head, offset } = useWindow(entries, rowHeight, height);
    const leaves = table.getVisibleLeafColumns();
    const cells = useActiveCell(entries.length, leaves.length, (row) => virtual.scrollToIndex(row));
    const items = virtual.getVirtualItems();
    const found = table.getFilteredRowModel().rows.length;
    const body = { grid, columns, leaves, cells, selectable, renderDetail, measure: virtual.measureElement };
    const find = (key: string) => columns.find((col) => col.key === key);

    return (
      <div
        ref={ref}
        className={cn(resolveLoadingClass(loading), "flex min-w-0 flex-col gap-3", className)}
        {...resolveLoading(loading)}
        {...props}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="search"
            aria-label={"Search " + label}
            placeholder="Search"
            value={grid.view.query ?? ""}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            className="min-w-40 flex-1"
          />
          {columnMenu(table, columns, grid.order)}
          <Button variant="outline" onClick={() => exportRows(grid, columns, exportName)}>
            Export CSV
          </Button>
          {toolbar}
        </div>
        {selectionBar(grid, bulkActions)}
        <div
          ref={scroll}
          style={{ ...size("--grid-height", height), ...size("--grid-head", offset) }}
          className="relative max-h-(--grid-height) w-full scroll-pt-(--grid-head) overflow-auto border border-border bg-base"
        >
          <table
            role="grid"
            aria-label={label}
            aria-rowcount={entries.length + 1}
            aria-colcount={leaves.length}
            aria-multiselectable={selectable || undefined}
            style={size("--grid-width", table.getTotalSize())}
            className="w-(--grid-width) table-fixed border-separate border-spacing-0 text-left text-sm"
          >
            <colgroup>
              {leaves.map((column) => (
                <col key={column.id} style={size("--col", column.getSize())} className="w-(--col)" />
              ))}
            </colgroup>
            <thead ref={head} className="sticky top-0 z-20">
              <tr>
                {table
                  .getHeaderGroups()
                  .flatMap((group) => group.headers.map((header) => headCell(header, grid, find(header.column.id))))}
              </tr>
              {columns.some((col) => col.filter) && (
                <tr>{leaves.map((column) => filterCell(column, find(column.id)))}</tr>
              )}
            </thead>
            <tbody onKeyDown={(event) => act(event, body, onRowOpen)}>
              {spacer(leaves.length, items[0]?.start ?? 0)}
              {items.map((item) => entryRow(body, item.index, item.key as React.Key))}
              {spacer(leaves.length, virtual.getTotalSize() - (items.at(-1)?.end ?? 0))}
            </tbody>
          </table>
        </div>
        {found === 0 && <EmptyState title={empty} />}
        <div role="status" className="text-sm text-muted">
          {found} of {rows.length} rows
        </div>
      </div>
    );
  },
);
DataGrid.displayName = "DataGrid";
