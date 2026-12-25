export const SORT_ICONS = { none: "arrow-up-down", ascending: "arrow-up", descending: "arrow-down" } as const;

export const SORT_ACTIONS = [
  { sort: "ascending", label: "Sort ascending", icon: "sort-ascending" },
  { sort: "descending", label: "Sort descending", icon: "sort-descending" },
] as const;
