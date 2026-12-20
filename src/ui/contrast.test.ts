import { expect, test } from "bun:test";

function luminance(hex: string) {
  const [r, g, b] = hex.match(/[\da-f]{2}/gi)!.map((pair) => {
    const component = Number.parseInt(pair, 16) / 255;

    return component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test("palette text reaches 4.5:1 on each surface in light and dark mode", async () => {
  const css = await Bun.file(import.meta.dir + "/palette.css").text();
  const pairs = css.matchAll(/--([\w-]+): light-dark\((#\w+), (#\w+)\)/g);
  const tokens = Object.fromEntries(Array.from(pairs, ([, key, light, dark]) => [key, [light, dark]]));

  for (const theme of [0, 1]) {
    for (const surface of ["bg-background", "bg", "bg-light"]) {
      for (const text of ["primary", "muted", "text-success", "text-error", "text-warning", "text-confirmation"]) {
        const a = luminance(tokens[surface][theme]);
        const b = luminance(tokens[text][theme]);

        expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), text + " on " + surface).toBeGreaterThanOrEqual(4.5);
      }
    }
  }
});
