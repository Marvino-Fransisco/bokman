import { FIELD_OPERATORS, OPERATORS } from "./constants";
import type { FilterBarDraft, FilterBarField, FilterBarFilter, FilterBarOperator } from "./type";

const text = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

function same(cell: unknown, value: string) {
  return typeof cell === "number" ? cell === Number(value) && value.trim() !== "" : text(cell) === text(value);
}

function between(cell: unknown, low: number, high: number) {
  const reading = typeof cell === "number" ? cell : Number.NaN;

  return reading >= low && reading <= high;
}

const TESTS: Record<FilterBarOperator, (cell: unknown, filter: FilterBarDraft) => boolean> = {
  equals: (cell, filter) => same(cell, filter.value ?? ""),
  notEquals: (cell, filter) => !same(cell, filter.value ?? ""),
  contains: (cell, filter) => text(cell).includes(text(filter.value)),
  greaterThan: (cell, filter) => typeof cell === "number" && cell > Number(filter.value),
  lessThan: (cell, filter) => typeof cell === "number" && cell < Number(filter.value),
  between: (cell, filter) => between(cell, Number(filter.value), Number(filter.to)),
  isEmpty: (cell) => text(cell) === "",
};

export function matchFilters(row: Readonly<Record<string, unknown>>, filters: readonly FilterBarDraft[]) {
  return filters.every((filter) => TESTS[filter.operator](row[filter.field], filter));
}

export function operatorsOf(field: FilterBarField | undefined): readonly FilterBarOperator[] {
  return FIELD_OPERATORS[field?.type ?? "text"];
}

export function isComplete(draft: FilterBarDraft) {
  const filled = (value: string | undefined) => (value ?? "").trim() !== "";

  if (draft.operator === "isEmpty") {
    return true;
  }

  return filled(draft.value) && (draft.operator !== "between" || filled(draft.to));
}

export function toFilter(draft: FilterBarDraft): FilterBarFilter {
  const value = draft.operator === "isEmpty" ? undefined : draft.value?.trim();
  const to = draft.operator === "between" ? draft.to?.trim() : undefined;

  return {
    id: [draft.field, draft.operator, value, to].join(":"),
    field: draft.field,
    operator: draft.operator,
    value,
    to,
  };
}

export function describeFilter(filter: FilterBarDraft, fields: readonly FilterBarField[]) {
  const field = fields.find((item) => item.key === filter.field);
  const value = field?.options?.find((option) => option.id === filter.value)?.label ?? filter.value;
  const tail = filter.operator === "between" ? [value, "and", filter.to] : [value];

  return [field?.label ?? filter.field, OPERATORS[filter.operator], ...tail].filter(Boolean).join(" ");
}
