import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { AreaChart } from "./components/area-chart";
import { BarChart } from "./components/bar-chart";
import { StackedBarChart } from "./components/stacked-bar-chart";
import { ScatterChart } from "./components/scatter-chart";
import { Heatmap } from "./components/heatmap";
import { RangeBar } from "./components/range-bar";
import { ChartLegend } from "./components/chart-legend";
import { ChartTooltip } from "./components/chart-tooltip";
import { LineChart } from "./components/line-chart";
import { clipSeries, createScale, indexAt, linePath } from "./components/line-chart/scale";
import { ChartBrush } from "./components/chart-brush";
import { rangeIndexes } from "./components/chart-brush/resolver";
import { ChartSync } from "./components/chart-sync";
import { FilterBar, matchFilters } from "./components/filter-bar";
import { describeFilter, isComplete, toFilter } from "./components/filter-bar/resolver";

const monthly = [2, null, 4, 5].map((value, month) => ({ date: "2025-0" + (month + 1) + "-01", value }));

test("a line breaks at missing readings instead of drawing them as zero", () => {
  const scale = createScale([{ name: "A", points: monthly }], [], 800)!;
  const path = linePath(monthly, scale, false);

  expect(path.match(/M/g)).toHaveLength(2);
  expect(path).not.toContain("NaN");
  expect(scale.ticks.every((tick) => tick > 1)).toBe(true);
  expect(createScale([{ name: "A", points: [{ date: "2025-01-01", value: null }] }], [], 800)).toBeUndefined();
});

test("a line chart labels references, markers and periods and clips to its range", () => {
  const html = render(
    h(LineChart, {
      label: "Prices",
      formatValue: (value: number) => value + "%",
      series: [{ name: "A", points: monthly }],
      references: [{ label: "Target", value: 9 }],
      markers: [
        { label: "Decision", date: "2025-03-01" },
        { label: "Outside", date: "2030-01-01" },
      ],
      periods: [{ label: "Recession", from: "2025-01-01", to: "2025-02-01" }],
    }),
  );

  for (const word of ["Target 9%", "Decision", "Recession", "Target: 9%", "Recession: 2025-01-01 to 2025-02-01"]) {
    expect(html).toContain(word);
  }

  expect(html).not.toContain(">Outside<");
  expect(
    clipSeries([{ name: "A", points: monthly }], { start: "2025-02-01", end: "2025-03-15" })[0]!.points,
  ).toHaveLength(2);
  expect(indexAt(monthly, Date.parse("2025-03-20"))).toBe(2);
  expect(indexAt(monthly, 0)).toBe(0);
});

test("synchronised charts read the shared date", () => {
  const chart = (name: string) =>
    h(LineChart, { key: name, label: name, formatValue: String, series: [{ name, points: monthly }] });

  const html = render(h(ChartSync, { date: "2025-03-01" }, chart("A"), chart("B")));

  expect(html.split("2025-03-01").length - 1).toBe(2);
  expect(html).not.toContain(">2025-04-01<");
});

test("a brush maps a date range to slider positions", () => {
  expect(rangeIndexes(monthly, { start: "2025-02-01", end: "2025-03-10" })).toEqual([1, 2]);
  expect(rangeIndexes(monthly)).toEqual([0, 3]);
  expect(rangeIndexes(monthly, { start: "2031-01-01" })).toEqual([3, 3]);

  const html = render(h(ChartBrush, { label: "Period", points: monthly }));

  expect(html).toContain("Period 1");
  expect(html).toContain("2025-04-01");
  expect(render(h(ChartBrush, { label: "Period", points: [] }))).toContain("No data");
});

test("filters match rows by operator and describe themselves", () => {
  const row = { country: "Japan", latest: 2.6, note: null };
  const fields = [{ key: "latest", label: "Latest", type: "number" as const }];

  expect(matchFilters(row, [{ field: "country", operator: "contains", value: "jap" }])).toBe(true);
  expect(matchFilters(row, [{ field: "country", operator: "notEquals", value: "japan" }])).toBe(false);
  expect(matchFilters(row, [{ field: "latest", operator: "between", value: "2", to: "3" }])).toBe(true);
  expect(matchFilters(row, [{ field: "latest", operator: "greaterThan", value: "2.6" }])).toBe(false);
  expect(matchFilters(row, [{ field: "note", operator: "isEmpty" }])).toBe(true);
  expect(matchFilters(row, [{ field: "note", operator: "lessThan", value: "5" }])).toBe(false);
  expect(matchFilters(row, [])).toBe(true);
  expect(isComplete({ field: "latest", operator: "between", value: "2", to: " " })).toBe(false);
  expect(toFilter({ field: "latest", operator: "isEmpty", value: "stale" }).value).toBeUndefined();

  const filter = toFilter({ field: "latest", operator: "between", value: "2", to: "4" });
  const html = render(h(FilterBar, { fields, defaultValue: [filter], count: 1 }));

  expect(describeFilter(filter, fields)).toBe("Latest is between 2 and 4");
  expect(html).toContain("Remove filter: Latest is between 2 and 4");
  expect(html).toContain("1 result<");
  expect(html).toContain("Clear all");
});

test("range clamps the drawing only and labels reference points", () => {
  const html = render(
    h(RangeBar, { label: "Range", min: 0, max: 5, value: 7, references: [{ value: 2, label: "Base" }] }),
  );

  for (const word of ["100%", "7", "above range", "Base"]) {
    expect(html).toContain(word);
  }

  expect(render(h(RangeBar, { label: "Range", min: 1, max: 1, value: 2 }))).toContain("Invalid range");
});

test("areas close to baseline and missing series are empty", () => {
  const props = { label: "Prices", formatValue: String };

  const html = render(
    h(AreaChart, {
      ...props,
      series: [
        {
          name: "A",
          points: [
            { date: "2025-01-01", value: 2 },
            { date: "2025-01-02", value: 4 },
          ],
        },
      ],
    }),
  );

  expect(html).toContain('Z"');
  expect(render(h(AreaChart, { ...props, series: [] }))).toContain("No data");
});

test("mixed and flat values produce finite accessible plots", () => {
  const label = "Test";

  for (const el of [
    h(BarChart, {
      label,
      data: [
        { label: "A", value: -2 },
        { label: "B", value: 0 },
      ],
    }),
    h(StackedBarChart, { label, data: [{ label: "A", values: { food: 4, goods: -2 } }] }),
    h(ScatterChart, { label, data: [{ x: 0, y: 0 }] }),
    h(Heatmap, { label, columns: ["A"], rows: [{ label: "B", values: [0] }] }),
  ]) {
    const html = render(el);

    expect(html).toContain("Test");
    expect(html).not.toMatch(/NaN|Infinity/);
    expect(html).not.toContain("No data");
  }
});

test("legend and readings carry text", () => {
  expect(render(h(ChartLegend, { series: ["A", "B"] }))).toContain("aria-pressed");
  expect(render(h(ChartTooltip, { label: "2025", items: [{ name: "GDP", value: "2%" }] }))).toContain("2%");
});
