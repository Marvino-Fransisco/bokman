import { useRef, useState } from "react";
import { MONTHS_IN_YEAR, YEARS_SHOWN } from "../../common/date/constants";
import { addMonths, isBetween, sameMonth, todayIso, viewOf } from "../../common/date/resolver";
import type { MonthView } from "../../common/date/type";
import { useValue } from "../../common/value/hook";
import { extendRange } from "./resolver";
import type { CalendarDirection, CalendarOptions, CalendarRange, CalendarScreen } from "./type";

const EMPTY: CalendarRange = { start: "", end: "" };

export function useCalendarSelection(options: CalendarOptions) {
  const {
    mode = "single",
    value,
    defaultValue = "",
    onValueChange,
    range,
    defaultRange = EMPTY,
    onRangeChange,
  } = options;

  const [date, changeDate] = useValue(value, defaultValue, onValueChange);
  const [span, changeSpan] = useValue(range, defaultRange, onRangeChange);
  const [hover, setHover] = useState("");
  const open = mode === "range" && Boolean(span.start) && !span.end;

  function pick(iso: string) {
    if (mode === "single") {
      changeDate(iso);
    } else {
      changeSpan(extendRange(span, iso));
    }
  }

  return {
    anchor: mode === "single" ? date : span.start,
    pick,
    setHover,
    isSelected: (iso: string) => (mode === "single" ? iso === date : iso === span.start || iso === span.end),
    isBetween: (iso: string) => mode === "range" && isBetween(iso, span.start, span.end || (open ? hover : "")),
  };
}

export function useCalendarView(anchor: string, months: number) {
  const [view, setView] = useState<MonthView>(() => viewOf(anchor));
  const [screen, setScreen] = useState<CalendarScreen>("days");
  const [direction, setDirection] = useState<CalendarDirection>("none");
  const [focus, setFocus] = useState("");
  const moving = useRef(false);

  const visible = (iso: string) =>
    Array.from({ length: months }, (_, index) => addMonths(view, index)).some((month) => sameMonth(iso, month));

  function show(next: MonthView, toward: CalendarDirection) {
    setDirection(toward);
    setView(next);
  }

  function page(step: number) {
    const amounts: Record<CalendarScreen, number> = {
      days: step,
      months: step * MONTHS_IN_YEAR,
      years: step * MONTHS_IN_YEAR * YEARS_SHOWN,
    };

    show(addMonths(view, amounts[screen]), step > 0 ? "forward" : "backward");
  }

  function focusOn(iso: string) {
    moving.current = true;
    setFocus(iso);

    if (!visible(iso)) {
      show(viewOf(iso), iso > focus ? "forward" : "backward");
    }
  }

  return {
    view,
    screen,
    direction,
    focus,
    visible,
    page,
    focusOn,
    setScreen,
    choose(next: MonthView, then: CalendarScreen) {
      show(next, "none");
      setScreen(then);
    },
    today() {
      setScreen("days");
      focusOn(todayIso());
    },
    focusRef: (iso: string) =>
      iso === focus && moving.current
        ? (element: HTMLButtonElement | null) => {
            element?.focus();
            moving.current = false;
          }
        : undefined,
  };
}
