import { useState } from "react";
import { useValue } from "../../common/value/hook";
import { isFilled, joinDate, splitDate } from "./resolver";
import type { DateFieldParts } from "./type";

export function useDateField(value: string | undefined, defaultValue: string, onValueChange?: (date: string) => void) {
  const [current, change] = useValue(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<DateFieldParts | null>(null);
  const [seen, setSeen] = useState(current);

  if (seen !== current) {
    setSeen(current);

    if (current) {
      setDraft(null);
    }
  }

  const parts = draft ?? splitDate(current);

  return {
    current,
    parts,
    incomplete: draft !== null && isFilled(draft),
    edit(key: string, text: string) {
      const next = { ...parts, [key]: text };
      const iso = joinDate(next);

      setDraft(iso ? null : next);

      if (iso !== current) {
        setSeen(iso);
        change(iso);
      }
    },
  };
}
