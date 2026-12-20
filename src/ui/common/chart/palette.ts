const swatches = [
  "bg-primary",
  "bg-(--text-confirmation)",
  "bg-(--text-success)",
  "bg-(--text-warning)",
  "bg-(--text-error)",
];

const fills = [
  "fill-primary",
  "fill-(--text-confirmation)",
  "fill-(--text-success)",
  "fill-(--text-warning)",
  "fill-(--text-error)",
];

const strokes = [
  "stroke-primary",
  "stroke-(--text-confirmation)",
  "stroke-(--text-success)",
  "stroke-(--text-warning)",
  "stroke-(--text-error)",
];

export const swatch = (position: number) => swatches[position % swatches.length];
export const fill = (position: number) => fills[position % fills.length];
export const stroke = (position: number) => strokes[position % strokes.length];
