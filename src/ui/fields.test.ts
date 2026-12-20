import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Combobox } from "./components/combobox";
import { MultiSelect } from "./components/multi-select";
import { DatePicker } from "./components/date-picker";
import { DateRangePicker } from "./components/date-range-picker";
import { InputOTP } from "./components/input-otp";
import { PasswordInput } from "./components/password-input";

test("search controls identify selection", () => {
  const options = [{ id: "us", label: "USA" }];

  expect(render(h(Combobox, { options, label: "Country", defaultValue: "us" }))).toContain("USA");
  expect(render(h(MultiSelect, { options, label: "Countries", defaultValue: ["us"] }))).toContain("Remove USA");
});

test("date controls expose native date entry and invalid ranges", () => {
  expect(render(h(DatePicker, { "aria-label": "Date" }))).toContain('type="date"');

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
