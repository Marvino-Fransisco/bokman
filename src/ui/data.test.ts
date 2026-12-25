import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Command } from "./components/command";
import { groupResults, matchScore, openPage } from "./components/command/resolver";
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

test("command search is fuzzy, reads keywords and ranks closer matches first", () => {
  const items = [
    { id: "jp", label: "Japan Interest Rate", group: "Indicators" },
    { id: "id", label: "Indonesia Consumer Price Index", group: "Indicators", keywords: ["inflation"] },
    { id: "in", label: "Inflation expectations", group: "Indicators" },
  ];

  expect(Array.from(groupResults(items, "indonesia inflation").values()).flat()).toEqual([items[1]!]);
  expect(Array.from(groupResults(items, "infl").values()).flat()).toEqual([items[2]!, items[1]!]);
  expect(matchScore(items[0]!, "jir")).toBeGreaterThan(0);
  expect(matchScore(items[0]!, "xyz")).toBe(0);
  expect(groupResults(items, "anything", [], false).get("Indicators")).toHaveLength(3);
});

test("command lists recent items first and opens nested pages", () => {
  const child = { id: "c", label: "Child" };
  const items = [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta", children: [child] },
  ];

  expect(Array.from(groupResults(items, "", ["b"]).keys())).toEqual(["Recent", ""]);
  expect(groupResults(items, "al", ["b"]).has("Recent")).toBe(false);
  expect(openPage(items, ["b"])).toEqual({ page: [child], parents: [items[1]!] });
  expect(openPage(items, ["gone"]).page).toBe(items);

  const html = render(h(Command, { label: "Search", items, recent: ["a"], loading: true, footer: "Hints" }));

  for (const word of ["Recent", "Searching", "Hints", 'aria-busy="true"']) {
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
