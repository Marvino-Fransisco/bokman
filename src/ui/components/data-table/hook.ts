import { useState } from "react";
import type { TableSort } from "../table-head";
import { compareCells, matchesRow } from "./resolver";
import type { DataColumn, DataRow, DataSort } from "./type";

export function useTable(columns: readonly DataColumn[], rows: readonly DataRow[], defaultPageSize: number) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<DataSort>();
  const [current, setPage] = useState(1);
  const [size, setSize] = useState(Number.isInteger(defaultPageSize) && defaultPageSize > 0 ? defaultPageSize : 10);
  const visible = columns.filter((col) => !hidden.includes(col.key));
  const filtered = rows.filter((row) => matchesRow(row, columns, query, filters));

  if (sort) {
    filtered.sort((a, b) => compareCells(a[sort.key], b[sort.key]) * (sort.direction === "ascending" ? 1 : -1));
  }

  return {
    hidden,
    visible,
    filtered,
    filters,
    sort,
    size,
    page: Math.min(current, Math.max(1, Math.ceil(filtered.length / size))),
    setPage,
    updateSort(key: string) {
      setSort({ key, direction: sort?.key === key && sort.direction === "ascending" ? "descending" : "ascending" });
      setPage(1);
    },
    sortBy(key: string, direction: TableSort) {
      setSort(direction === "none" ? undefined : { key, direction });
      setPage(1);
    },
    filterBy(key: string, text: string) {
      setFilters({ ...filters, [key]: text });
      setPage(1);
    },
    toggle(key: string) {
      setHidden(hidden.includes(key) ? hidden.filter((item) => item !== key) : [...hidden, key]);
    },
    resize(value: number) {
      setSize(value);
      setPage(1);
    },
    filter(text: string) {
      setQuery(text.toLowerCase().trim());
      setPage(1);
    },
  };
}
