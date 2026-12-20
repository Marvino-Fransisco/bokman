import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { HoverCard } from "./components/hover-card";
import { ResizablePanel } from "./components/resizable-panel";
import { Stepper } from "./components/stepper";
import { Timeline } from "./components/timeline";
import { Banner } from "./components/banner";
import { CopyButton } from "./components/copy-button";

test("workspace separator is named, keyboard focusable and clamped", () => {
  const html = render(h(ResizablePanel, { label: "Split", first: "A", second: "B", defaultSize: 99, max: 80 }));

  expect(html).toContain('role="separator"');
  expect(html).toContain('aria-valuenow="80"');
  expect(html).toContain('tabindex="0"');
});

test("steps and events retain accessible order", () => {
  expect(render(h(Stepper, { steps: ["First", "Last"], current: 1 }))).toContain('aria-current="step"');
  expect(render(h(Timeline, { events: [{ id: "1", title: "Released", date: "2025-01-01" }] }))).toContain("<time");
});

test("feedback retains text and controls", () => {
  expect(render(h(Banner, { tone: "warning" }, "Stale"))).toContain("Stale");
  expect(render(h(CopyButton, { value: "1" }))).toContain("Copy");
  expect(render(h(HoverCard, { trigger: h("button", null, "Preview") }, "Details"))).toContain("Preview");
});
