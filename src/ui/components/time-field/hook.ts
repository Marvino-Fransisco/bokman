import { useState } from "react";
import { useValue } from "../../common/value/hook";
import { isFilled, joinTime, splitTime } from "./resolver";
import type { HourCycle, TimeFieldParts } from "./type";

export function useTimeField(
  value: string | undefined,
  defaultValue: string,
  cycle: HourCycle,
  onValueChange?: (time: string) => void,
) {
  const [current, change] = useValue(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<TimeFieldParts | null>(null);
  const [seen, setSeen] = useState(current);

  if (seen !== current) {
    setSeen(current);

    if (current) {
      setDraft(null);
    }
  }

  const parts = draft ?? splitTime(current, cycle);

  return {
    current,
    parts,
    incomplete: draft !== null && isFilled(draft, cycle),
    edit(key: string, text: string) {
      const next = { ...parts, [key]: text };
      const time = joinTime(next, cycle);

      setDraft(time ? null : next);

      if (time !== current) {
        setSeen(time);
        change(time);
      }
    },
  };
}
