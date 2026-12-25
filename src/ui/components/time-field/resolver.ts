import { ISO_TIME } from "../../common/date/constants";
import { HALF_DAY, LAST_HOUR, LAST_MINUTE, PERIODS } from "./constants";
import type { HourCycle, TimeFieldParts } from "./type";

const EMPTY: TimeFieldParts = { hour: "", minute: "", period: "" };
const pad = (value: number) => String(value).padStart(2, "0");

export function parseTime(text: string | undefined): { hour: number; minute: number } | undefined {
  const match = ISO_TIME.exec(text ?? "");
  const [hour, minute] = [Number(match?.[1]), Number(match?.[2])];

  return match && hour <= LAST_HOUR && minute <= LAST_MINUTE ? { hour, minute } : undefined;
}

export const toTime = (hour: number, minute: number) => `${pad(hour)}:${pad(minute)}`;

export function splitTime(time: string, cycle: HourCycle): TimeFieldParts {
  const parsed = parseTime(time);

  if (!parsed) {
    return EMPTY;
  }

  if (cycle === 24) {
    return { hour: pad(parsed.hour), minute: pad(parsed.minute), period: "" };
  }

  return {
    hour: pad(parsed.hour % HALF_DAY || HALF_DAY),
    minute: pad(parsed.minute),
    period: PERIODS[parsed.hour < HALF_DAY ? 0 : 1],
  };
}

export const isFilled = (parts: TimeFieldParts, cycle: HourCycle) =>
  parts.hour.length === 2 && parts.minute.length === 2 && (cycle === 24 || parts.period !== "");

export function joinTime(parts: TimeFieldParts, cycle: HourCycle): string {
  if (!isFilled(parts, cycle)) {
    return "";
  }

  const hour = Number(parts.hour);
  const full = cycle === 24 ? hour : (hour % HALF_DAY) + (parts.period === PERIODS[1] ? HALF_DAY : 0);

  return parseTime(toTime(full, Number(parts.minute))) ? toTime(full, Number(parts.minute)) : "";
}

export function formatTime(time: string, cycle: HourCycle): string {
  const parts = splitTime(time, cycle);

  return parts.hour ? `${parts.hour}:${parts.minute}${parts.period ? ` ${parts.period}` : ""}` : "";
}
