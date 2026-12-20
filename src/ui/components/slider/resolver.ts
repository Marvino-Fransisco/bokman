export function resolveThumbs(label: string, values: readonly number[] = [0]): string[] {
  return values.map((_, index) => (values.length > 1 ? `${label} ${index + 1}` : label));
}
