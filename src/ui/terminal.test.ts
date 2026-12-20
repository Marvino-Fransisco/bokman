import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { StatChange } from "./components/stat-change";
import { Sparkline } from "./components/sparkline";
import { SegmentedControl } from "./components/segmented-control";
import { SegmentedControlItem } from "./components/segmented-control-item";
import { EmptyState } from "./components/empty-state";
import { InputGroup } from "./components/input-group";

test("direction is independent from semantic tone", () => {
  const html = render(h(StatChange, { direction: "down", tone: "success" }, "1%"));

  expect(html).toContain("Down");
  expect(html).toContain("text-success");
});

test("trend handles flat and missing data", () => {
  expect(render(h(Sparkline, { data: [], label: "GDP" }))).toContain("No data");

  const html = render(h(Sparkline, { data: [5, 5], label: "GDP" }));

  expect(html).toContain("GDP");
  expect(html).not.toContain("NaN");
});

test("control selection and empty state", () => {
  expect(render(h(SegmentedControl, { defaultValue: "a" }, h(SegmentedControlItem, { value: "a" }, "A")))).toContain(
    'data-state="on"',
  );

  expect(render(h(EmptyState, { title: "No rows" }))).toContain("No rows");
  expect(render(h(InputGroup))).toContain("focus-within");
});
