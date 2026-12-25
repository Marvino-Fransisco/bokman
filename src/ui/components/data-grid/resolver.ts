import type { DataGridColumn, DataGridRow, DataGridSort, DataGridView } from "./type";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

const COMPARISONS: Record<string, (value: number, limit: number) => boolean> = {
  ">=": (value, limit) => value >= limit,
  "<=": (value, limit) => value <= limit,
  ">": (value, limit) => value > limit,
  "<": (value, limit) => value < limit,
  "=": (value, limit) => value === limit,
};

export function compareValues(left: unknown, right: unknown) {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return collator.compare(String(left ?? ""), String(right ?? ""));
}

function matchNumber(value: number, text: string): boolean | undefined {
  const [low, high, ...rest] = text.split("..");

  if (high !== undefined && rest.length === 0 && low !== "" && high !== "") {
    return Number.isNaN(Number(low) + Number(high)) ? undefined : value >= Number(low) && value <= Number(high);
  }

  const sign = Object.keys(COMPARISONS).find((item) => text.startsWith(item));
  const limit = Number(text.slice(sign?.length ?? 0));

  return sign && text.length > sign.length && !Number.isNaN(limit) ? COMPARISONS[sign]!(value, limit) : undefined;
}

export function matchExpression(value: unknown, expression: string): boolean {
  const text = expression.trim().toLowerCase();

  if (!text) {
    return true;
  }

  const numeric = typeof value === "number" ? matchNumber(value, text) : undefined;

  return (
    numeric ??
    String(value ?? "")
      .toLowerCase()
      .includes(text)
  );
}

function csvCell(value: unknown) {
  const raw = typeof value === "object" && value !== null ? JSON.stringify(value) : String(value ?? "");
  const text = typeof value === "string" && "=+-@\t\r".includes(raw.charAt(0)) && raw ? "'" + raw : raw;

  return ['"', ",", "\n", "\r"].some((mark) => text.includes(mark)) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

export function toCsv(columns: readonly DataGridColumn[], rows: readonly DataGridRow[]) {
  const lines = [
    columns.map((col) => csvCell(col.label)),
    ...rows.map((row) => columns.map((col) => csvCell(row[col.key]))),
  ];

  return lines.map((line) => line.join(",")).join("\r\n");
}

export function resolveUpdate<T>(updater: T | ((old: T) => T), old: T): T {
  return typeof updater === "function" ? (updater as (old: T) => T)(old) : updater;
}

export function viewState(view: DataGridView, keys: readonly string[]) {
  const order = [...(view.order ?? []).filter((key) => keys.includes(key))];

  return {
    globalFilter: view.query ?? "",
    sorting: (view.sort ?? []).map((item) => ({ id: item.key, desc: item.direction === "descending" })),
    columnFilters: Object.entries(view.filters ?? {}).map(([id, value]) => ({ id, value })),
    columnVisibility: Object.fromEntries((view.hidden ?? []).map((key) => [key, false])),
    columnOrder: [...order, ...keys.filter((key) => !order.includes(key))],
    columnSizing: { ...view.widths },
    grouping: [...(view.groupBy ?? [])].filter((key) => keys.includes(key)),
  };
}

export function sortView(sorting: readonly { id: string; desc: boolean }[]): DataGridSort[] {
  return sorting.map((item) => ({ key: item.id, direction: item.desc ? "descending" : "ascending" }));
}

export function filterView(filters: readonly { id: string; value: unknown }[]) {
  return Object.fromEntries(filters.filter((item) => item.value).map((item) => [item.id, String(item.value)]));
}

export function hiddenView(visibility: Record<string, boolean>) {
  return Object.keys(visibility).filter((key) => visibility[key] === false);
}

export function moveKey(order: readonly string[], key: string, change: number) {
  const from = order.indexOf(key);
  const to = from + change;

  if (from < 0 || to < 0 || to >= order.length) {
    return [...order];
  }

  const next = order.filter((item) => item !== key);

  next.splice(to, 0, key);

  return next;
}

export function countLeaves(rows: readonly { subRows: readonly unknown[] }[]): number {
  return rows.reduce(
    (count, row) => count + (row.subRows.length ? countLeaves(row.subRows as { subRows: unknown[] }[]) : 1),
    0,
  );
}

export function download(name: string, text: string) {
  const link = document.createElement("a");

  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}
