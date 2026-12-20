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
