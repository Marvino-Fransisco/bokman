import { DAYS_IN_WEEK, ISO_DATE, MONTHS_IN_YEAR, WEEKS_SHOWN } from "./constants";
import type { DateOrder, DateParts, MonthView, WeekStart } from "./type";

const pad = (value: number, length = 2) => String(value).padStart(length, "0");
const utc = ({ year, month, day }: DateParts) => new Date(Date.UTC(year, month - 1, day));

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

export const toIso = ({ year, month, day }: DateParts) => `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

export function parseDate(text: string | undefined): DateParts | undefined {
  const match = ISO_DATE.exec(text ?? "");

  if (!match) {
    return undefined;
  }

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const valid = month >= 1 && month <= MONTHS_IN_YEAR && day >= 1 && day <= daysInMonth(year, month);

  return valid ? { year, month, day } : undefined;
}

export function todayIso(): string {
  const now = new Date();

  return toIso({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}

export function addDays(iso: string, amount: number): string {
  const date = utc(parseDate(iso)!);

  date.setUTCDate(date.getUTCDate() + amount);

  return toIso({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() });
}

export function addMonths(view: MonthView, amount: number): MonthView {
  const index = view.year * MONTHS_IN_YEAR + (view.month - 1) + amount;

  return {
    year: Math.floor(index / MONTHS_IN_YEAR),
    month: (((index % MONTHS_IN_YEAR) + MONTHS_IN_YEAR) % MONTHS_IN_YEAR) + 1,
  };
}

export function shiftMonth(iso: string, amount: number): string {
  const parts = parseDate(iso)!;
  const view = addMonths(parts, amount);

  return toIso({ ...view, day: Math.min(parts.day, daysInMonth(view.year, view.month)) });
}

export const viewOf = (iso: string | undefined): MonthView => {
  const { year, month } = parseDate(iso) ?? parseDate(todayIso())!;

  return { year, month };
};

export const sameMonth = (iso: string, view: MonthView) => iso.startsWith(`${pad(view.year, 4)}-${pad(view.month)}-`);

export function monthGrid(view: MonthView, weekStart: WeekStart): string[] {
  const first = toIso({ ...view, day: 1 });
  const offset = (utc(parseDate(first)!).getUTCDay() - weekStart + DAYS_IN_WEEK) % DAYS_IN_WEEK;

  return Array.from({ length: DAYS_IN_WEEK * WEEKS_SHOWN }, (_, index) => addDays(first, index - offset));
}

export function weekdayNames(locale: string | undefined, weekStart: WeekStart, width: "short" | "narrow" | "long") {
  const format = new Intl.DateTimeFormat(locale, { weekday: width, timeZone: "UTC" });
  const sunday = Date.UTC(2023, 0, 1);

  return Array.from({ length: DAYS_IN_WEEK }, (_, index) =>
    format.format(new Date(sunday + ((index + weekStart) % DAYS_IN_WEEK) * 86_400_000)),
  );
}

export function monthNames(locale: string | undefined, width: "short" | "long") {
  const format = new Intl.DateTimeFormat(locale, { month: width, timeZone: "UTC" });

  return Array.from({ length: MONTHS_IN_YEAR }, (_, index) => format.format(new Date(Date.UTC(2023, index, 1))));
}

export function formatDate(
  iso: string,
  locale?: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
) {
  const parts = parseDate(iso);

  return parts ? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(utc(parts)) : "";
}

export function dateOrder(locale?: string): DateOrder {
  const parts = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(
    new Date(Date.UTC(2023, 10, 22)),
  );

  return parts.filter((part) => /^(day|month|year)$/.test(part.type)).map((part) => part.type) as DateOrder;
}

export function dateSeparator(locale?: string): string {
  const parts = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(
    new Date(Date.UTC(2023, 10, 22)),
  );

  return parts.find((part) => part.type === "literal")?.value.trim() || "/";
}

export const isBetween = (iso: string, start: string, end: string) =>
  Boolean(start && end) && iso >= (start < end ? start : end) && iso <= (start < end ? end : start);
