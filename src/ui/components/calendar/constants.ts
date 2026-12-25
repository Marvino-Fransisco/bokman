export const DAY_KEYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
export const MONTH_KEYS: Record<string, number> = { PageUp: -1, PageDown: 1 };
export const SLIDE = {
  forward: "animate-ui-shift-left",
  backward: "animate-ui-shift-right",
  none: "animate-ui-fade-in",
} as const;
