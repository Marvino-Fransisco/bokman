import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Command } from "./components/command";
import { DataTable } from "./components/data-table";
import { compareCells } from "./components/data-table/resolver";
import { Pagination } from "./components/pagination";
import { Table } from "./components/table";

test("command exposes grouped options and shortcut labels", () => {
  const html = render(
    h(Command, { label: "Search", items: [{ id: "1", label: "Export", group: "File", shortcut: "⌘E" }] }),
  );

  for (const word of ["combobox", "listbox", "File", "Export", "⌘E"]) {
    expect(html).toContain(word);
  }
});

test("a table keeps visually hidden labels inside its scroll area", () => {
  expect(render(h(Table, { "aria-label": "Yields" }))).toContain('class="relative w-full overflow-x-auto"');
});

test("table renders first page and selection controls", () => {
  const html = render(
    h(DataTable, {
      label: "Jobs",
      columns: [{ key: "name", label: "Name" }],
      rows: [
        { id: "a", name: "Alpha" },
        { id: "b", name: "Beta" },
      ],
      defaultPageSize: 1,
    }),
  );

  expect(html).toContain("Alpha");
  expect(html).not.toContain("Beta");
  expect(html).toContain("Select a");
  expect(html).toContain("2 results");
});

test("financial figures sort numerically including negatives and decimals", () => {
  expect([-1, 2.4, -2, 2.11].sort(compareCells)).toEqual([-2, -1, 2.11, 2.4]);
  expect(["Q10", "Q2"].sort(compareCells)).toEqual(["Q2", "Q10"]);
});

test("pagination exposes totals and sizes", () => {
  const html = render(
    h(Pagination, {
      page: 1,
      pageCount: 1,
      total: 0,
      pageSize: 10,
      onPageChange: () => undefined,
      onPageSizeChange: () => undefined,
    }),
  );

  expect(html).toContain("0 results");
  expect(html).toContain("Page size");
});
