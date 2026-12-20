export function pointerSize(el: HTMLElement, x: number) {
  const box = el.parentElement!.getBoundingClientRect();
  const width = Math.max(1, box.width - el.offsetWidth);
  const distance = getComputedStyle(el).direction === "rtl" ? box.right - x : x - box.left;

  return Math.round((100 * (distance - el.offsetWidth / 2)) / width);
}

export function keySize(key: string, value: number, min: number, max: number, el: HTMLElement) {
  const step = getComputedStyle(el).direction === "rtl" ? -1 : 1;
  const keys: Record<string, number> = { ArrowLeft: value - step, ArrowRight: value + step, Home: min, End: max };

  return keys[key];
}
