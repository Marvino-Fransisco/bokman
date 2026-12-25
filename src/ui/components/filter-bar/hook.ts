import { useState } from "react";
import { isComplete, operatorsOf, toFilter } from "./resolver";
import type { FilterBarDraft, FilterBarFilter, FilterBarOptions } from "./type";

export function useFilters({ fields, value, defaultValue = [], onValueChange }: FilterBarOptions) {
  const [inner, setInner] = useState<readonly FilterBarFilter[]>(defaultValue);
  const [open, setOpen] = useState(false);
  const first = fields[0];
  const blank: FilterBarDraft = { field: first?.key ?? "", operator: operatorsOf(first)[0]!, value: "", to: "" };
  const [draft, setDraft] = useState(blank);
  const filters = value ?? inner;
  const field = fields.find((item) => item.key === draft.field) ?? first;

  const change = (next: FilterBarFilter[]) => {
    setInner(next);
    onValueChange?.(next);
  };

  return {
    filters,
    open,
    setOpen,
    draft,
    field,
    operators: operatorsOf(field),
    complete: isComplete(draft),
    edit: (patch: Partial<FilterBarDraft>) => setDraft({ ...draft, ...patch }),
    pick(key: string) {
      const next = fields.find((item) => item.key === key);

      setDraft({ field: key, operator: operatorsOf(next)[0]!, value: "", to: "" });
    },
    add() {
      const filter = toFilter(draft);

      change([...filters.filter((item) => item.id !== filter.id), filter]);
      setDraft(blank);
      setOpen(false);
    },
    remove: (id: string) => change(filters.filter((item) => item.id !== id)),
    clear: () => change([]),
  };
}
