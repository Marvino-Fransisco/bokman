import { addDays, sameMonth, shiftMonth, todayIso } from "../../common/date/resolver";
import type { MonthView } from "../../common/date/type";
import { DAY_KEYS, MONTH_KEYS } from "./constants";
import type { CalendarDayState, CalendarOptions, CalendarRange } from "./type";

export function resolveMove(key: string, iso: string): string | undefined {
  if (DAY_KEYS[key]) {
    return addDays(iso, DAY_KEYS[key]);
  }

  return MONTH_KEYS[key] ? shiftMonth(iso, MONTH_KEYS[key]) : undefined;
}

export function resolveDay(
  iso: string,
  view: MonthView,
  limits: CalendarOptions,
): Pick<CalendarDayState, "outside" | "today" | "disabled"> {
  const { min, max, isDateDisabled } = limits;

  return {
    outside: !sameMonth(iso, view),
    today: iso === todayIso(),
    disabled: Boolean((min && iso < min) || (max && iso > max) || isDateDisabled?.(iso)),
  };
}

export function resolveTone(state: CalendarDayState) {
  if (state.selected) {
    return "selected";
  }

  if (state.between) {
    return "between";
  }

  return state.outside ? "outside" : "plain";
}

export function extendRange(range: CalendarRange, iso: string): CalendarRange {
  if (!range.start || range.end) {
    return { start: iso, end: "" };
  }

  return iso < range.start ? { start: iso, end: range.start } : { start: range.start, end: iso };
}
