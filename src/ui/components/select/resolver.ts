import type { SelectOption, SelectProps } from "./type";

const textOf = (option: SelectOption) =>
  [typeof option.label === "string" ? option.label : option.value, option.keywords ?? ""].join(" ").toLowerCase();

export function filterOptions(options: readonly SelectOption[], query: string): readonly SelectOption[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);

  return words.length === 0
    ? options
    : options.filter((option) => words.every((word) => textOf(option).includes(word)));
}

export function nextEnabled(items: readonly SelectOption[], from: number, step: number): number {
  for (let offset = 1; offset <= items.length; offset += 1) {
    const index = (from + step * offset + items.length * offset) % items.length;

    if (!items[index]?.disabled) {
      return index;
    }
  }

  return -1;
}

export function edgeEnabled(items: readonly SelectOption[], last: boolean): number {
  return last ? nextEnabled(items, 0, -1) : nextEnabled(items, -1, 1);
}

export function startingWith(items: readonly SelectOption[], letter: string, after: number): number {
  const order = items.map((_, index) => (after + 1 + index) % items.length);

  return order.find((index) => !items[index]?.disabled && textOf(items[index]!).startsWith(letter.toLowerCase())) ?? -1;
}

export function omitOwn(properties: SelectProps) {
  const { options, value, defaultValue, onValueChange, placeholder, name, required, clearable, ...first } = properties;
  const { searchable, searchPlaceholder, onSearch, debounce, emptyMessage, errorMessage, ...second } = first;
  const { open, defaultOpen, onOpenChange, loading, className, radius, variant, size, ...rest } = second;

  return rest;
}
