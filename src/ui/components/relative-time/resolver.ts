import { JUST_NOW, UNITS } from "./constants";

export function relativeLabel(date: number, now: number, locale?: string): string {
  const distance = date - now;

  if (!Number.isFinite(distance)) {
    return "Unknown time";
  }

  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  if (Math.abs(distance) < JUST_NOW) {
    return format.format(0, "second");
  }

  const [unit, size] = UNITS.find(([, span]) => Math.abs(distance) >= span) ?? UNITS[UNITS.length - 1]!;

  return format.format(Math.trunc(distance / size), unit);
}
