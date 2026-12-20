export function stack(values: Readonly<Record<string, number>>, names: string[], hidden: readonly string[]) {
  let low = 0;
  let high = 0;

  const parts = names.flatMap((name, color) => {
    const value = values[name];

    if (!Number.isFinite(value) || hidden.includes(name)) {
      return [];
    }

    const bottom = value >= 0 ? high : low + value;
    const top = value >= 0 ? high + value : low;

    low = Math.min(bottom, low);
    high = Math.max(top, high);

    return [{ name, value, top, bottom, color }];
  });

  return { low, high, parts };
}

export function reading(value: number, hidden: boolean, format: (value: number) => string) {
  if (hidden) {
    return "Hidden";
  }

  return Number.isFinite(value) ? format(value) : "No data";
}

export function barIndex(event: React.PointerEvent<SVGSVGElement>, step: number) {
  const rect = event.currentTarget.getBoundingClientRect();

  return Math.floor((((event.clientX - rect.left) * 600) / rect.width - 56) / step);
}
