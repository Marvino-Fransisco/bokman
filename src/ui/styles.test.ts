import { expect, test } from "bun:test";
import { compile } from "tailwindcss";

test("palette utilities use consumer colors without replacing Tailwind's text-base size", async () => {
  const styles = await Bun.file(import.meta.dir + "/styles.css").text();
  const compiler = await compile(`@theme inline { --text-base: 1rem; }\n${styles}\n@tailwind utilities;`);
  const states = ["error", "warning", "confirmation", "success"];

  const css = compiler.build([
    "text-base",
    "bg-background",
    "bg-base",
    "bg-light",
    "text-primary",
    "text-muted",
    "border-border",
    ...states.flatMap((state) => [`bg-${state}`, `text-${state}`]),
  ]);

  expect(css).toContain("font-size: 1rem");

  for (const token of ["bg-background", "bg", "bg-light", "primary", "muted", "border"]) {
    expect(css).toContain(`var(--${token})`);
  }

  for (const state of states) {
    expect(css).toContain(`background-color: var(--bg-${state})`);
    expect(css).toContain(`color: var(--text-${state})`);
  }
});
