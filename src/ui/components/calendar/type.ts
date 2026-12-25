import type { HTMLAttributes } from "react";
import type { MonthView, WeekStart } from "../../common/date/type";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";

export type CalendarRange = { start: string; end: string };
export type CalendarScreen = "days" | "months" | "years";
export type CalendarDirection = "forward" | "backward" | "none";

export interface CalendarOptions {
  mode?: "single" | "range";
  value?: string;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  range?: CalendarRange;
  defaultRange?: CalendarRange;
  onRangeChange?: (range: CalendarRange) => void;
  min?: string;
  max?: string;
  isDateDisabled?: (date: string) => boolean;
  weekStartsOn?: WeekStart;
  locale?: string;
  months?: 1 | 2;
  showToday?: boolean;
}

export interface CalendarProps
  extends
    CalendarOptions,
    LoadingProps,
    RadiusProps,
    Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {}

export interface CalendarDayState {
  outside: boolean;
  today: boolean;
  selected: boolean;
  between: boolean;
  disabled: boolean;
}

export interface CalendarMonthProps extends RadiusProps {
  view: MonthView;
  caption: boolean;
  locale?: string;
  weekStartsOn: WeekStart;
  tabStop: string;
  stateOf: (date: string) => CalendarDayState;
  focusRef: (date: string) => ((element: HTMLButtonElement | null) => void) | undefined;
  onPick: (date: string) => void;
  onHover: (date: string) => void;
  onMove: (event: React.KeyboardEvent, date: string) => void;
}

export interface CalendarChoicesProps extends RadiusProps {
  label: string;
  items: readonly { key: number; label: string; current: boolean; disabled?: boolean }[];
  onPick: (key: number) => void;
}

export interface CalendarHeaderProps {
  screen: CalendarScreen;
  month: string;
  year: string;
  onPage: (step: number) => void;
  onScreenChange: (screen: CalendarScreen) => void;
}
