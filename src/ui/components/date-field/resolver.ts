import { parseDate, toIso } from "../../common/date/resolver";
import type { DateFieldParts } from "./type";

const EMPTY: DateFieldParts = { day: "", month: "", year: "" };
const YEAR_LENGTH = 4;

export function splitDate(iso: string): DateFieldParts {
  const parts = parseDate(iso);

  return parts
    ? {
        day: String(parts.day).padStart(2, "0"),
        month: String(parts.month).padStart(2, "0"),
        year: String(parts.year).padStart(YEAR_LENGTH, "0"),
      }
    : EMPTY;
}

export const isFilled = (parts: DateFieldParts) =>
  parts.day.length === 2 && parts.month.length === 2 && parts.year.length === YEAR_LENGTH;

export function joinDate(parts: DateFieldParts): string {
  if (!isFilled(parts)) {
    return "";
  }

  const iso = `${parts.year}-${parts.month}-${parts.day}`;
  const parsed = parseDate(iso);

  return parsed ? toIso(parsed) : "";
}
