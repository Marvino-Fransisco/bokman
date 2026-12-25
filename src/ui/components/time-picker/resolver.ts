import { HALF_DAY, PERIODS, parseTime, toTime } from "../time-field";
import { HOURS_IN_DAY, MINUTES_IN_HOUR } from "./constants";

const pad = (value: number) => String(value).padStart(2, "0");

export function hourItems(cycle: 12 | 24, hour: number | undefined) {
  const count = cycle === 24 ? HOURS_IN_DAY : HALF_DAY;

  return Array.from({ length: count }, (_, index) => {
    const shown = cycle === 24 ? index : index + 1;

    return {
      key: String(shown),
      label: pad(shown),
      selected: hour !== undefined && (cycle === 24 ? hour === shown : (hour % HALF_DAY || HALF_DAY) === shown),
    };
  });
}

export function minuteItems(step: number, minute: number | undefined) {
  const size = Math.max(1, Math.min(MINUTES_IN_HOUR, Math.round(step)));

  return Array.from({ length: Math.ceil(MINUTES_IN_HOUR / size) }, (_, index) => ({
    key: String(index * size),
    label: pad(index * size),
    selected: minute === index * size,
  }));
}

export function periodItems(hour: number | undefined) {
  return PERIODS.map((period, index) => ({
    key: period,
    label: period,
    selected: hour !== undefined && (hour < HALF_DAY ? 0 : 1) === index,
  }));
}

export function withHour(value: string, shown: number, cycle: 12 | 24): string {
  const current = parseTime(value) ?? { hour: 0, minute: 0 };
  const afternoon = current.hour >= HALF_DAY;
  const hour = cycle === 24 ? shown : (shown % HALF_DAY) + (afternoon ? HALF_DAY : 0);

  return toTime(hour, current.minute);
}

export function withMinute(value: string, minute: number): string {
  return toTime(parseTime(value)?.hour ?? 0, minute);
}

export function withPeriod(value: string, period: string): string {
  const current = parseTime(value) ?? { hour: 0, minute: 0 };

  return toTime((current.hour % HALF_DAY) + (period === PERIODS[1] ? HALF_DAY : 0), current.minute);
}
