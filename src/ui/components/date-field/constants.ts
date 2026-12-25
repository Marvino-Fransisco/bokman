export const DATE_SEGMENTS = {
  day: { label: "Day", min: 1, max: 31, length: 2, placeholder: "dd" },
  month: { label: "Month", min: 1, max: 12, length: 2, placeholder: "mm" },
  year: { label: "Year", min: 1, max: 9999, length: 4, placeholder: "yyyy" },
} as const;
