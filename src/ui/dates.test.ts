import { expect, test } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { addMonths, dateOrder, isBetween, monthGrid, parseDate, shiftMonth } from "./common/date/resolver";
import { Breadcrumb } from "./components/breadcrumb";
import { BreadcrumbItem } from "./components/breadcrumb-item";
import { follow } from "./components/breadcrumb-item/resolver";
import { Calendar } from "./components/calendar";
import { extendRange, resolveMove } from "./components/calendar/resolver";
import { joinDate } from "./components/date-field/resolver";
import { Icon } from "./components/icon";
import { ICON_NAMES } from "./components/icon/constants";
import { resolveKey, stepNumber, typeDigit } from "./components/segmented-input/resolver";
import { Select } from "./components/select";
import { filterOptions } from "./components/select/resolver";
import { TableHead } from "./components/table-head";
import { formatTime, joinTime, splitTime } from "./components/time-field/resolver";
import { withHour, withPeriod } from "./components/time-picker/resolver";

const day = {
  kind: "number",
  key: "day",
  label: "Day",
  value: "",
  min: 1,
  max: 31,
  length: 2,
  placeholder: "dd",
} as const;

test("dates parse strictly and month maths clamps the day", () => {
  expect(parseDate("2026-02-30")).toBeUndefined();
  expect(parseDate("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
  expect(addMonths({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  expect(shiftMonth("2026-01-31", 1)).toBe("2026-02-28");
  expect(isBetween("2026-03-05", "2026-03-10", "2026-03-01")).toBe(true);
  expect(dateOrder("en-US")).toEqual(["month", "day", "year"]);
  expect(dateOrder("id-ID")).toEqual(["day", "month", "year"]);
});

test("a month grid has six weeks and starts on the chosen weekday", () => {
  const monday = monthGrid({ year: 2026, month: 3 }, 1);
  const sunday = monthGrid({ year: 2026, month: 3 }, 0);

  expect(monday).toHaveLength(42);
  expect(monday[0]).toBe("2026-02-23");
  expect(sunday[0]).toBe("2026-03-01");
  expect(monday).toContain("2026-03-31");
});

test("calendar keys move by day, week and month, and a range orders its ends", () => {
  expect(resolveMove("ArrowRight", "2026-03-31")).toBe("2026-04-01");
  expect(resolveMove("ArrowUp", "2026-03-03")).toBe("2026-02-24");
  expect(resolveMove("PageDown", "2026-01-31")).toBe("2026-02-28");
  expect(resolveMove("a", "2026-01-31")).toBeUndefined();
  expect(extendRange({ start: "", end: "" }, "2026-03-10")).toEqual({ start: "2026-03-10", end: "" });
  expect(extendRange({ start: "2026-03-10", end: "" }, "2026-03-02")).toEqual({
    start: "2026-03-02",
    end: "2026-03-10",
  });
  expect(extendRange({ start: "2026-03-02", end: "2026-03-10" }, "2026-03-20")).toEqual({
    start: "2026-03-20",
    end: "",
  });
});

test("calendar marks the selected day and disables days outside the limits", () => {
  const html = render(h(Calendar, { value: "2026-03-18", min: "2026-03-05", locale: "en-GB" }));

  expect(html).toContain("March");
  expect(html).toMatch(/aria-selected="true"[^>]*aria-label="Wednesday,? 18 March 2026"/);
  expect(html).toMatch(/disabled=""[^>]*aria-label="Wednesday,? 4 March 2026"/);
  expect(
    render(h(Calendar, { mode: "range", months: 2, range: { start: "2026-03-30", end: "2026-04-02" } })),
  ).toContain("April 2026");
});

test("a segment takes digits, moves on when full, and steps with wrap-around", () => {
  expect(typeDigit(day, "4")).toEqual({ value: "04", full: true });
  expect(typeDigit(day, "1")).toEqual({ value: "1", full: false });
  expect(typeDigit({ ...day, value: "1" }, "8")).toEqual({ value: "18", full: true });
  expect(stepNumber({ ...day, value: "31" }, 1)).toBe("01");
  expect(stepNumber(day, -1)).toBe("31");
  expect(resolveKey({ ...day, value: "" }, "Backspace")).toEqual({ value: "", move: -1 });
  expect(resolveKey(day, "ArrowRight")).toEqual({ move: 1 });
  expect(resolveKey(day, "x")).toEqual({});
});

test("date and time fields join only complete, real values", () => {
  expect(joinDate({ day: "18", month: "03", year: "2026" })).toBe("2026-03-18");
  expect(joinDate({ day: "31", month: "02", year: "2026" })).toBe("");
  expect(joinDate({ day: "1", month: "03", year: "2026" })).toBe("");
  expect(splitTime("00:05", 12)).toEqual({ hour: "12", minute: "05", period: "AM" });
  expect(joinTime({ hour: "12", minute: "05", period: "PM" }, 12)).toBe("12:05");
  expect(joinTime({ hour: "12", minute: "05", period: "AM" }, 12)).toBe("00:05");
  expect(joinTime({ hour: "23", minute: "59", period: "" }, 24)).toBe("23:59");
  expect(formatTime("14:30", 12)).toBe("02:30 PM");
  expect(withHour("14:30", 3, 12)).toBe("15:30");
  expect(withPeriod("14:30", "AM")).toBe("02:30");
});

test("select searches labels and keywords and has a search field unless turned off", () => {
  const options = [
    { value: "id", label: "Indonesia", keywords: "jakarta" },
    { value: "jp", label: "Japan" },
  ];

  expect(filterOptions(options, "jak").map((option) => option.value)).toEqual(["id"]);
  expect(filterOptions(options, "").length).toBe(2);
  expect(render(h(Select, { options, defaultValue: "jp", "aria-label": "Country" }))).toContain("Japan");
  expect(render(h(Select, { options, loading: true, "aria-label": "Country" }))).toContain("ui-skeleton");
});

test("a table head menu is opt-in and shows the active sort and filter", () => {
  const row = (head: React.ReactElement) => render(h("table", null, h("thead", null, h("tr", null, head))));
  const plain = row(h(TableHead, null, "Yield"));
  const menu = row(
    h(TableHead, { menu: true, sort: "descending", filter: "4", onSortChange: () => undefined }, "Yield"),
  );

  expect(plain).not.toContain("<button");
  expect(menu).toContain('aria-haspopup="dialog"');
  expect(menu).toContain('aria-sort="descending"');
  expect(menu).toContain('data-icon="arrow-down"');
  expect(menu).toContain('data-icon="filter"');
});

test("a breadcrumb link opens in the same tab, a new tab, or both", () => {
  const calls: string[] = [];
  const view = {
    open: (href: string) => calls.push("open " + href),
    location: { assign: (href: string) => calls.push("go " + href) },
  };

  follow("/a", "both", undefined, view);
  follow("/b", "new-tab", undefined, view);
  follow("/c", "same-tab", (href) => calls.push("router " + href), view);

  expect(calls).toEqual(["open /a", "go /a", "open /b", "router /c"]);

  const html = render(
    h(
      Breadcrumb,
      null,
      h(BreadcrumbItem, { href: "/docs", open: "new-tab" }, "Docs"),
      h(BreadcrumbItem, { current: true }, "Now"),
    ),
  );

  expect(html).toContain('target="_blank"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain('aria-current="page"');
  expect(render(h(Breadcrumb, { loading: true }))).toContain("ui-skeleton");
});

test("every icon is one square-capped path", () => {
  expect(ICON_NAMES.length).toBeGreaterThan(80);

  for (const name of ICON_NAMES) {
    const html = render(h(Icon, { name }));

    expect(html).toContain('stroke-linecap="square"');
    expect(html.match(/<path/g)).toHaveLength(1);
  }
});
