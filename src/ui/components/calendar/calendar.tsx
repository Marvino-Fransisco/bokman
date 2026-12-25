"use client";

import { forwardRef } from "react";
import { YEARS_SHOWN } from "../../common/date/constants";
import {
  addMonths,
  formatDate,
  monthGrid,
  monthNames,
  toIso,
  todayIso,
  weekdayNames,
} from "../../common/date/resolver";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { radiusVariants } from "../../common/radius/variants";
import { cn } from "../../util";
import { Button } from "../button";
import { Icon } from "../icon";
import { SLIDE } from "./constants";
import { useCalendarSelection, useCalendarView } from "./hook";
import { resolveDay, resolveMove, resolveTone } from "./resolver";
import type { CalendarChoicesProps, CalendarHeaderProps, CalendarMonthProps, CalendarProps } from "./type";
import { calendarChoiceVariants, calendarDayVariants } from "./variants";

function CalendarMonth(properties: CalendarMonthProps) {
  const { view, caption, locale, weekStartsOn, tabStop, radius, stateOf, focusRef, onPick, onHover, onMove } =
    properties;

  const title = formatDate(toIso({ ...view, day: 1 }), locale, { month: "long", year: "numeric" });
  const long = weekdayNames(locale, weekStartsOn, "long");

  return (
    <div role="grid" aria-label={title} className="flex flex-col gap-1">
      {caption && <div className="px-1 text-center text-sm font-medium">{title}</div>}
      <div role="row" className="grid grid-cols-7 text-xs text-muted">
        {weekdayNames(locale, weekStartsOn, "short").map((name, index) => (
          <span
            key={long[index]}
            role="columnheader"
            aria-label={long[index]}
            className="grid h-8 w-full place-items-center"
          >
            {name.slice(0, 2)}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5" onPointerLeave={() => onHover("")}>
        {monthGrid(view, weekStartsOn).map((date) => {
          const state = stateOf(date);

          return (
            <button
              key={date}
              type="button"
              role="gridcell"
              ref={focusRef(date)}
              tabIndex={date === tabStop ? 0 : -1}
              disabled={state.disabled}
              aria-selected={state.selected}
              aria-current={state.today ? "date" : undefined}
              aria-label={formatDate(date, locale, { dateStyle: "full" })}
              onClick={() => onPick(date)}
              onPointerEnter={() => onHover(date)}
              onKeyDown={(event) => onMove(event, date)}
              className={calendarDayVariants({ radius, tone: resolveTone(state), today: state.today })}
            >
              {Number(date.slice(-2))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CalendarChoices({ label, items, radius, onPick }: CalendarChoicesProps) {
  return (
    <div role="listbox" aria-label={label} className="grid w-full min-w-63 animate-ui-pop-in grid-cols-3 gap-1">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="option"
          aria-selected={item.current}
          disabled={item.disabled}
          onClick={() => onPick(item.key)}
          className={calendarChoiceVariants({ radius, current: item.current })}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function CalendarHeader({ screen, month, year, onPage, onScreenChange }: CalendarHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-1">
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Previous" onClick={() => onPage(-1)}>
        <Icon name="chevron-left" />
      </Button>
      <div className="flex items-center gap-0.5 text-sm font-medium" aria-live="polite">
        {screen === "days" && (
          <Button type="button" variant="ghost" size="sm" className="text-sm" onClick={() => onScreenChange("months")}>
            {month}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-sm tabular-nums"
          onClick={() => onScreenChange(screen === "years" ? "days" : "years")}
        >
          {year}
        </Button>
      </div>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Next" onClick={() => onPage(1)}>
        <Icon name="chevron-right" />
      </Button>
    </div>
  );
}

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>((properties, ref) => {
  const { mode, value, defaultValue, onValueChange, range, defaultRange, onRangeChange, min, max, ...rest } =
    properties;

  const {
    isDateDisabled,
    weekStartsOn = 1,
    locale,
    months = 1,
    showToday = true,
    loading,
    radius,
    className,
    ...props
  } = rest;

  const selection = useCalendarSelection(properties);
  const calendar = useCalendarView(selection.anchor, months);
  const { view, screen } = calendar;
  const shown = Array.from({ length: months }, (_, index) => addMonths(view, index));
  const first = toIso({ ...view, day: 1 });

  const tabStop =
    [calendar.focus, selection.anchor, todayIso()].find((date) => date && calendar.visible(date)) ?? first;

  const base = Math.floor(view.year / YEARS_SHOWN) * YEARS_SHOWN;

  return (
    <div
      ref={ref}
      className={cn(
        resolveLoadingClass(loading),
        "inline-flex w-fit max-w-full flex-col gap-2 border border-border bg-base p-2 text-primary lg:p-3",
        radiusVariants({ radius }),
        className,
      )}
      {...resolveLoading(loading)}
      {...props}
    >
      <CalendarHeader
        screen={screen}
        month={formatDate(first, locale, { month: "long" })}
        year={screen === "years" ? `${base} – ${base + YEARS_SHOWN - 1}` : String(view.year)}
        onPage={calendar.page}
        onScreenChange={calendar.setScreen}
      />
      <div className="overflow-x-auto overflow-y-hidden">
        {screen === "days" && (
          <div key={first} className={cn("flex flex-wrap justify-center gap-4", SLIDE[calendar.direction])}>
            {shown.map((month) => (
              <CalendarMonth
                key={month.month}
                view={month}
                caption={months > 1}
                locale={locale}
                weekStartsOn={weekStartsOn}
                tabStop={tabStop}
                radius={radius}
                focusRef={calendar.focusRef}
                onHover={selection.setHover}
                onPick={(date) => {
                  selection.pick(date);
                  calendar.focusOn(date);
                }}
                onMove={(event, date) => {
                  const next = resolveMove(event.key, date);

                  if (next) {
                    event.preventDefault();
                    calendar.focusOn(next);
                  }
                }}
                stateOf={(date) => ({
                  ...resolveDay(date, month, { min, max, isDateDisabled }),
                  selected: selection.isSelected(date),
                  between: selection.isBetween(date),
                })}
              />
            ))}
          </div>
        )}
        {screen === "months" && (
          <CalendarChoices
            label="Month"
            radius={radius}
            items={monthNames(locale, "short").map((label, index) => ({
              key: index + 1,
              label,
              current: index + 1 === view.month,
            }))}
            onPick={(month) => calendar.choose({ year: view.year, month }, "days")}
          />
        )}
        {screen === "years" && (
          <CalendarChoices
            key={base}
            label="Year"
            radius={radius}
            items={Array.from({ length: YEARS_SHOWN }, (_, index) => ({
              key: base + index,
              label: String(base + index),
              current: base + index === view.year,
            }))}
            onPick={(year) => calendar.choose({ year, month: view.month }, "months")}
          />
        )}
      </div>
      {showToday && (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={calendar.today}>
          Today
        </Button>
      )}
    </div>
  );
});

Calendar.displayName = "Calendar";
