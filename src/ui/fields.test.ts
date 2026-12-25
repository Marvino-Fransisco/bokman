import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Combobox } from "./components/combobox";
import { MultiSelect } from "./components/multi-select";
import { DatePicker } from "./components/date-picker";
import { TimePicker } from "./components/time-picker";
import { DateRangePicker } from "./components/date-range-picker";
import { InputOTP } from "./components/input-otp";
import { PasswordInput } from "./components/password-input";

test("search controls identify selection", () => {
  const options = [{ id: "us", label: "USA" }];

  expect(render(h(Combobox, { options, label: "Country", defaultValue: "us" }))).toContain("USA");
  expect(render(h(MultiSelect, { options, label: "Countries", defaultValue: ["us"] }))).toContain("Remove USA");
});

test("date controls are custom fields with no native date entry, and report invalid ranges", () => {
  const field = render(
    h(DatePicker, { "aria-label": "Date", defaultValue: "2026-03-18", locale: "en-GB", name: "date" }),
  );

  expect(field).not.toContain('type="date"');
  expect(field).toContain('role="spinbutton"');
  expect(field).toContain('aria-label="Day"');
  expect(field).toContain('name="date" value="2026-03-18"');
  expect(field.indexOf('aria-label="Day"')).toBeLessThan(field.indexOf('aria-label="Month"'));
  expect(render(h(DatePicker, { variant: "button", defaultValue: "2026-03-18", locale: "en-GB" }))).toContain(
    "18 Mar 2026",
  );
  expect(render(h(DatePicker, { variant: "inline", defaultValue: "2026-03-18" }))).toContain('role="grid"');
  expect(render(h(TimePicker, { defaultValue: "14:30", hourCycle: 12 }))).toContain('value="PM"');
  expect(render(h(TimePicker, { variant: "inline", defaultValue: "14:30" }))).not.toContain('type="time"');

  expect(render(h(DateRangePicker, { defaultValue: { start: "2025-02-02", end: "2025-01-01" } }))).toContain(
    'role="alert"',
  );
});

test("credentials use correct names and browser autofill", () => {
  expect(render(h(InputOTP, { "aria-label": "Code" }))).toContain("one-time-code");

  const html = render(h(PasswordInput, { "aria-label": "Password", error: "Too short" }));

  expect(html).toContain("Show password");
  expect(html).toContain("Too short");
  expect(html).toContain('type="password"');
});
