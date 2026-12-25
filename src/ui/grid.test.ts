import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { DataGrid } from "./components/data-grid";
import { compareValues, matchExpression, moveKey, toCsv, viewState } from "./components/data-grid/resolver";
import { StatusIndicator } from "./components/status-indicator";
import { RelativeTime } from "./components/relative-time";
import { relativeLabel } from "./components/relative-time/resolver";

const columns = [
  { key: "name", label: "Name", pin: true, filter: true },
  { key: "group", label: "Group", group: true },
  { key: "value", label: "Value", align: "end" as const, tone: () => "error" as const },
];

const rows = [
  { id: "a", name: "Alpha", group: "One", value: 3 },
  { id: "b", name: "Beta", group: "Two", value: -1 },
  { id: "c", name: "Gamma", group: "One", value: null },
];

test("grid renders rows in the saved view order with sticky and toned cells", () => {
  const html = render(
    h(DataGrid, {
      label: "Series",
      columns,
      rows,
      selectable: true,
      defaultView: { sort: [{ key: "value", direction: "descending" }], hidden: ["group"] },
    }),
  );

  expect(html.indexOf("Alpha")).toBeLessThan(html.indexOf("Beta"));
  expect(html.indexOf("Beta")).toBeLessThan(html.indexOf("Gamma"));
  expect(html).toContain('aria-sort="descending"');
  expect(html).toContain("sticky start-(--pin)");
  expect(html).toContain("text-error");
  expect(html).toContain("Select a");
  expect(html).toContain("Filter Name");
  expect(html).not.toContain(">One<");
  expect(html).toContain("3 of 3 rows");
});

test("grid filters by the saved query and column expressions", () => {
  const html = render(h(DataGrid, { label: "Series", columns, rows, view: { filters: { value: ">0" } } }));

  expect(html).toContain("Alpha");
  expect(html).not.toContain("Beta");
  expect(html).toContain("1 of 3 rows");
  expect(render(h(DataGrid, { label: "Series", columns, rows, view: { query: "zzz" } }))).toContain("No results");
});

test("grid groups rows under expandable headings with leaf counts", () => {
  const html = render(h(DataGrid, { label: "Series", columns, rows, view: { groupBy: ["group"] } }));

  expect(html).toContain("Group: One");
  expect(html).toContain("(2)");
  expect(html).toContain('aria-expanded="true"');
  expect(html.indexOf("Group: One")).toBeLessThan(html.indexOf("Alpha"));
});

test("grid only renders the rows near the viewport", () => {
  const many = Array.from({ length: 2000 }, (_, i) => ({ id: "r" + i, name: "Row " + i, group: "G", value: i }));
  const html = render(h(DataGrid, { label: "Series", columns, rows: many, height: 220 }));

  expect(html).toContain("Row 0<");
  expect(html).not.toContain("Row 100<");
  expect(html).toContain('aria-rowcount="2001"');
});

test("filter expressions compare numbers and fall back to text", () => {
  expect(matchExpression(3, ">=3")).toBe(true);
  expect(matchExpression(3, "<3")).toBe(false);
  expect(matchExpression(-2, "-5..-1")).toBe(true);
  expect(matchExpression(6, "1..5")).toBe(false);
  expect(matchExpression(31, "3")).toBe(true);
  expect(matchExpression("Core CPI", "cpi")).toBe(true);
  expect(matchExpression(null, "x")).toBe(false);
  expect(matchExpression(5, ">")).toBe(false);
  expect([-1, 2.4, -2].sort(compareValues)).toEqual([-2, -1, 2.4]);
});

test("csv quotes separators and neutralises formulas", () => {
  expect(
    toCsv(
      [
        { key: "a", label: "A,B" },
        { key: "b", label: "B" },
      ],
      [{ id: "1", a: '=SUM("x")', b: -2 }],
    ),
  ).toBe('"A,B",B\r\n"\'=SUM(""x"")",-2');
});

test("views ignore unknown columns and columns move within bounds", () => {
  const state = viewState(
    { order: ["value", "gone"], groupBy: ["gone"], hidden: ["name"] },
    columns.map((col) => col.key),
  );

  expect(state.columnOrder).toEqual(["value", "name", "group"]);
  expect(state.grouping).toEqual([]);
  expect(state.columnVisibility).toEqual({ name: false });
  expect(moveKey(["a", "b", "c"], "c", -1)).toEqual(["a", "c", "b"]);
  expect(moveKey(["a", "b"], "a", -1)).toEqual(["a", "b"]);
});

test("status shows a word and announces work in progress", () => {
  const html = render(h(StatusIndicator, { busy: true }, "Fetching"));

  expect(html).toContain("Fetching");
  expect(html).toContain('aria-busy="true"');
  expect(render(h(StatusIndicator, { tone: "error" }, "Down"))).toContain("bg-(--text-error)");
});

test("relative time reads past and future against a fixed clock", () => {
  const now = Date.parse("2026-06-01T12:00:00Z");

  expect(relativeLabel(now - 120_000, now, "en")).toBe("2 minutes ago");
  expect(relativeLabel(now + 720_000, now, "en")).toBe("in 12 minutes");
  expect(relativeLabel(now - 3000, now, "en")).toBe("now");
  expect(relativeLabel(Number.NaN, now, "en")).toBe("Unknown time");

  const html = render(h(RelativeTime, { date: "2026-05-31T12:00:00Z", now, locale: "en" }));

  expect(html).toContain("yesterday");
  expect(html).toContain('dateTime="2026-05-31T12:00:00.000Z"');
});
