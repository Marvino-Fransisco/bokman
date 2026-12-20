export function linearScale(low: number, high: number, start: number, end: number) {
  if (low === high) {
    return () => (start + end) / 2;
  }

  return (value: number) => start + (end - start) * ((value - low) / (high - low));
}

export function axis(values: number[], start: number, end: number) {
  const min = values.reduce((a, b) => Math.min(a, b), values[0] ?? 0);
  const max = values.reduce((a, b) => Math.max(a, b), values[0] ?? 0);
  const low = min === max ? min - 1 : min;
  const high = min === max ? max + 1 : max;
  const at = linearScale(low, high, start, end);
  const ticks = Array.from({ length: 5 }, (_, i) => low + ((high - low) * i) / 4);

  return { at, ticks };
}
