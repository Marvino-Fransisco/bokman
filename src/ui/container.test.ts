import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Container } from "./components/container";

test("Container centers a responsive page by default", () => {
  const html = renderToStaticMarkup(createElement(Container));

  for (const token of ["w-full", "max-w-7xl", "mx-auto", "px-4", "sm:px-6", "lg:px-8"]) {
    expect(html).toContain(token);
  }
});

test("Container renders a single semantic child and consumes layout props", () => {
  const html = renderToStaticMarkup(
    createElement(Container, { asChild: true, size: "full", gutter: "none", align: "end" }, createElement("main")),
  );

  expect(html).toStartWith("<main ");
  expect(html).toContain("max-w-none");
  expect(html).toContain("ms-auto");
  expect(html).not.toMatch(/px-|gutter=|align=|size=|<div/);
});
