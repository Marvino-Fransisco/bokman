import type { DataColumn, DataRow } from "./type";

const collator = new Intl.Collator(undefined, { numeric: true });
const textOf = (value: DataRow[string]) => String(value ?? "").toLowerCase();

export function compareCells(left: DataRow[string], right: DataRow[string]) {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return collator.compare(String(left ?? ""), String(right ?? ""));
}

export function matchesRow(
  row: DataRow,
  columns: readonly DataColumn[],
  query: string,
  filters: Readonly<Record<string, string>>,
) {
  const everywhere = columns.some((col) => textOf(row[col.key]).includes(query));

  const perColumn = Object.entries(filters).every(([key, text]) =>
    textOf(row[key]).includes(text.toLowerCase().trim()),
  );

  return everywhere && perColumn;
}
