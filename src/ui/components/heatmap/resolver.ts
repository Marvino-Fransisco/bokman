export function intensity(value: number | null | undefined, low: number, high: number) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "text-muted";
  }

  const ratio = (value - low) / (high - low || 1);

  return [
    "bg-primary/5",
    "bg-primary/15",
    "bg-primary/25",
    "bg-primary/85 text-background",
    "bg-primary text-background",
  ][Math.round(4 * ratio)];
}

export function formatCell(value: number | null | undefined, format: (value: number) => string) {
  return typeof value === "number" && Number.isFinite(value) ? format(value) : "No data";
}
